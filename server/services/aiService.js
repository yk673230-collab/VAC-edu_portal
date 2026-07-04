const { GoogleGenAI } = require('@google/genai'); // Fallback to raw fetch or simple API call if client not installed, let's write a standard API fetch request to keep it package-independent

const fetchGeminiResponse = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    // Standard direct API call using fetch to avoid dependency version mismatch
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    const data = await response.json();
    if (data.candidates && data.candidates[0].content.parts[0].text) {
      return data.candidates[0].content.parts[0].text;
    }
    return null;
  } catch (error) {
    console.error('Gemini API request failed:', error);
    return null;
  }
};

const generatePerformanceInsights = async (studentName, grades, attendance) => {
  // Construct the prompt for Gemini
  const prompt = `
    You are EduSync ERP's Academic AI Advisor.
    Analyze the academic records of the student: "${studentName}" and provide highly personalized, encouraging, and constructive recommendations.
    
    Academic Grades (out of 100):
    ${grades.map(g => `- ${g.subjectName}: Score of ${g.score}/100. Teacher Remarks: "${g.remarks}"`).join('\n')}
    
    Subject Attendance (percentage):
    ${attendance.map(a => `- ${a.subjectName}: ${a.percentage}% attendance.`).join('\n')}
    
    Format your response in structured Markdown. Provide:
    1. A summary performance rating (e.g. Excellent, Good, Needs Improvement).
    2. Detailed analysis of strengths and warnings (e.g. attendance below 75%, low grades).
    3. Custom action points they can execute today (e.g., attend next lectures, contact faculty, solve mock papers).
    Be professional, direct, and supportive. Keep it under 250 words.
  `;

  // Try calling Gemini first
  const aiResponse = await fetchGeminiResponse(prompt);
  if (aiResponse) {
    return aiResponse;
  }

  // Fallback Rule-Based Engine
  let responseText = `### EduSync AI Academic Summary for **${studentName}**\n\n`;
  
  let warnings = [];
  let strengths = [];
  let actionPoints = [];
  
  // Analyze Attendance
  let attendanceOk = true;
  attendance.forEach(a => {
    if (a.percentage < 75) {
      warnings.push(`* **Low Attendance Warning in ${a.subjectName} (${a.percentage}%)**: Your attendance is below the mandatory 75% limit. You run the risk of shortage debarment.`);
      actionPoints.push(`* Attend all upcoming lecture slots in **${a.subjectName}** to improve class participation.`);
      attendanceOk = false;
    } else {
      strengths.push(`* **Good attendance in ${a.subjectName} (${a.percentage}%)**: Excellent consistency, keep attending.`);
    }
  });

  // Analyze Grades
  let academicOk = true;
  grades.forEach(g => {
    if (g.score < 50) {
      warnings.push(`* **Critical Academic Performance in ${g.subjectName} (${g.score}/100)**: Failed to cross average marks.`);
      actionPoints.push(`* Meet with faculty member in charge of **${g.subjectName}** for clarification on homework mistakes.`);
      academicOk = false;
    } else if (g.score >= 85) {
      strengths.push(`* **Academic Distinction in ${g.subjectName} (${g.score}/100)**: Outstanding subject comprehension.`);
    }
  });

  // Overall Evaluation
  let status = "Balanced Performance";
  if (!attendanceOk && !academicOk) {
    status = "⚠️ Action Required (Academic & Attendance Shortage)";
  } else if (!attendanceOk) {
    status = "⚠️ Attendance Shortage Warning";
  } else if (!academicOk) {
    status = "⚠️ Performance Review Needed";
  } else if (grades.length > 0 && strengths.length === grades.length + attendance.length) {
    status = "🌟 Exceptional (Dean's List Candidate)";
  }

  responseText += `**Current Standing**: ${status}\n\n`;

  if (strengths.length > 0) {
    responseText += `#### Key Strengths\n`;
    responseText += strengths.join('\n') + '\n\n';
  }

  if (warnings.length > 0) {
    responseText += `#### Areas for Improvement\n`;
    responseText += warnings.join('\n') + '\n\n';
  } else {
    responseText += `#### Areas for Improvement\n* No warnings generated. Maintain this standard.\n\n`;
  }

  // Generic fallback action points if none added
  if (actionPoints.length === 0) {
    actionPoints.push(`* Continue reviewing lecture slides weekly.`);
    actionPoints.push(`* Visit library to research extra credit readings.`);
  }

  responseText += `#### Recommended Action Plan\n`;
  responseText += actionPoints.join('\n');

  return responseText;
};

module.exports = {
  generatePerformanceInsights
};
