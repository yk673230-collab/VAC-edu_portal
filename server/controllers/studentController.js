const {
  Student,
  Subject,
  Attendance,
  Exam,
  Grade,
  Note,
  Assignment,
  Timetable,
  Notice,
  Placement,
  Complaint
} = require('../models/Schemas');
const aiService = require('../services/aiService');

// Helper to get active Student Profile
const getStudentProfile = async (userId) => {
  return await Student.findOne({ user: userId })
    .populate('department')
    .populate('course')
    .populate('hostel')
    .populate('transport');
};

// @desc    Get Student Dashboard Stats
// @route   GET /api/student/dashboard
// @access  Private (Student)
const getDashboardData = async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.user._id);
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // 1. Attendance Analytics
    const subjects = await Subject.find({ course: student.course, semester: student.semester });
    const subjectIds = subjects.map(s => s._id);

    const attendances = await Attendance.find({ subject: { $in: subjectIds } });
    let totalClasses = 0;
    let presentCount = 0;

    const subjectRecords = subjects.map(sub => {
      let total = 0;
      let present = 0;
      attendances.forEach(att => {
        if (String(att.subject) === String(sub._id)) {
          const record = att.records.find(r => String(r.student) === String(student._id));
          if (record) {
            total++;
            if (record.status === 'Present') presentCount++;
          }
        }
      });
      totalClasses += total;
      presentCount += present;
      return {
        _id: sub._id,
        code: sub.code,
        name: sub.name,
        total,
        present,
        percentage: total > 0 ? Math.round((present / total) * 100) : 100
      };
    });

    const attendancePercent = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 100;

    // 2. Fees summaries
    let totalDue = 0;
    let totalPaid = 0;
    student.feeRecords.forEach(f => {
      totalDue += f.amount;
      totalPaid += f.paidAmount;
    });
    const feeOutstanding = totalDue - totalPaid;

    // 3. Assignments Summary
    const allAssignments = await Assignment.find({ subject: { $in: subjectIds } });
    let submittedCount = 0;
    allAssignments.forEach(a => {
      const submitted = a.submissions.some(s => String(s.student) === String(student._id));
      if (submitted) submittedCount++;
    });
    const pendingAssignments = allAssignments.length - submittedCount;

    // 4. Placements list
    const placements = await Placement.find({ deadline: { $gte: new Date() } }).limit(3);

    // 5. Notices
    const notices = await Notice.find({ audience: { $in: ['All', 'Student'] } }).sort({ createdAt: -1 }).limit(5);

    // 6. Recent Grades
    const grades = await Grade.find({ student: student._id }).populate('subject').populate('exam').limit(5);

    res.json({
      success: true,
      stats: {
        attendancePercent,
        totalClasses,
        presentCount,
        feeOutstanding,
        pendingAssignments,
        totalAssignments: allAssignments.length,
        subjectRecords
      },
      hostel: student.hostel ? { name: student.hostel.name, room: student.hostelRoom } : null,
      transport: student.transport ? { route: student.transport.routeCode, stop: student.transportStop } : null,
      recentNotices: notices,
      recentGrades: grades,
      placements
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan QR code to log attendance
// @route   POST /api/student/attendance/qr-scan
// @access  Private (Student)
const scanQrAttendance = async (req, res, next) => {
  const { qrToken } = req.body;
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // Look for active QR session matches
    const att = await Attendance.findOne({ qrActive: true, qrToken });
    if (!att) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired QR code session'
      });
    }

    // Find the record for the student and mark them present
    const record = att.records.find(r => String(r.student) === String(student._id));
    if (record) {
      if (record.status === 'Present') {
        return res.json({ success: true, message: 'Your attendance is already marked Present', attendance: att });
      }
      record.status = 'Present';
    } else {
      // If student was not default listed, push a record
      att.records.push({ student: student._id, status: 'Present' });
    }

    await att.save();
    res.json({ success: true, message: 'Attendance marked Present successfully via QR code', attendance: att });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student timetable slots
// @route   GET /api/student/timetable
// @access  Private (Student)
const getStudentTimetable = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const timetable = await Timetable.find({
      course: student.course,
      semester: student.semester
    }).populate('slots.subject');

    res.json({ success: true, timetable });
  } catch (error) {
    next(error);
  }
};

// @desc    Get course notes for student subjects
// @route   GET /api/student/notes
// @access  Private (Student)
const getStudentNotes = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const subjects = await Subject.find({ course: student.course, semester: student.semester });
    const subjectIds = subjects.map(s => s._id);

    const notes = await Note.find({ subject: { $in: subjectIds } }).populate('subject').populate('faculty', 'name');
    res.json({ success: true, notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignments lists and student submissions statuses
// @route   GET /api/student/assignments
// @access  Private (Student)
const getStudentAssignments = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const subjects = await Subject.find({ course: student.course, semester: student.semester });
    const subjectIds = subjects.map(s => s._id);

    const assignments = await Assignment.find({ subject: { $in: subjectIds } })
      .populate('subject')
      .populate('faculty', 'name');

    // Attach student specific status to each assignment
    const list = assignments.map(a => {
      const submission = a.submissions.find(s => String(s.student) === String(student._id));
      return {
        _id: a._id,
        title: a.title,
        description: a.description,
        subject: a.subject,
        faculty: a.faculty,
        dueDate: a.dueDate,
        maxMarks: a.maxMarks,
        createdAt: a.createdAt,
        submitted: !!submission,
        submissionDetails: submission || null
      };
    });

    res.json({ success: true, assignments: list });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Assignment Solutions
// @route   POST /api/student/assignments/:id/submit
// @access  Private (Student)
const submitAssignment = async (req, res, next) => {
  const { fileUrl } = req.body;
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

    // Check if student already submitted
    const existingIndex = assignment.submissions.findIndex(s => String(s.student) === String(student._id));
    if (existingIndex !== -1) {
      assignment.submissions[existingIndex].fileUrl = fileUrl || '';
      assignment.submissions[existingIndex].submittedAt = new Date();
    } else {
      assignment.submissions.push({
        student: student._id,
        fileUrl: fileUrl || '',
        submittedAt: new Date()
      });
    }

    await assignment.save();
    res.json({ success: true, message: 'Assignment solution submitted successfully', assignment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student academic grades
// @route   GET /api/student/grades
// @access  Private (Student)
const getStudentGrades = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const grades = await Grade.find({ student: student._id })
      .populate('subject')
      .populate('exam');

    res.json({ success: true, grades });
  } catch (error) {
    next(error);
  }
};

// @desc    File a college complaint
// @route   POST /api/student/complaints
// @access  Private (Student)
const submitComplaint = async (req, res, next) => {
  const { category, title, description } = req.body;
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const comp = await Complaint.create({
      student: student._id,
      category,
      title,
      description
    });

    res.status(201).json({ success: true, complaint: comp });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints filed by student
// @route   GET /api/student/complaints
// @access  Private (Student)
const getComplaints = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const list = await Complaint.find({ student: student._id }).sort({ createdAt: -1 });
    res.json({ success: true, complaints: list });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placements job listings
// @route   GET /api/student/placements
// @access  Private (Student)
const getPlacements = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const jobs = await Placement.find({});
    // Map with applied statuses
    const list = jobs.map(j => {
      const app = j.applicants.find(a => String(a.student) === String(student._id));
      return {
        _id: j._id,
        companyName: j.companyName,
        jobTitle: j.jobTitle,
        salaryPackage: j.salaryPackage,
        eligibility: j.eligibility,
        deadline: j.deadline,
        description: j.description,
        applied: !!app,
        applicationStatus: app ? app.status : null
      };
    });

    res.json({ success: true, placements: list });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for job openings
// @route   POST /api/student/placements/:id/apply
// @access  Private (Student)
const applyForPlacement = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const job = await Placement.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Placement drive not found' });

    const alreadyApplied = job.applicants.some(a => String(a.student) === String(student._id));
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this opening' });
    }

    job.applicants.push({ student: student._id });
    await job.save();

    res.json({ success: true, message: 'Application submitted successfully', placement: job });
  } catch (error) {
    next(error);
  }
};

// @desc    Retrieve AI-powered performance feedback
// @route   GET /api/student/ai-insights
// @access  Private (Student)
const getAiInsights = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // Fetch grades and attendance to analyze
    const grades = await Grade.find({ student: student._id }).populate('subject');
    const subjects = await Subject.find({ course: student.course, semester: student.semester });
    const subjectIds = subjects.map(s => s._id);

    const attendances = await Attendance.find({ subject: { $in: subjectIds } });
    
    // Map attendance per subject
    const attendanceStats = subjects.map(sub => {
      let total = 0;
      let present = 0;
      attendances.forEach(att => {
        if (String(att.subject) === String(sub._id)) {
          const record = att.records.find(r => String(r.student) === String(student._id));
          if (record) {
            total++;
            if (record.status === 'Present') present++;
          }
        }
      });
      return {
        subjectName: sub.name,
        percentage: total > 0 ? Math.round((present / total) * 100) : 100
      };
    });

    const gradesStats = grades.map(g => ({
      subjectName: g.subject.name,
      score: g.marksObtained,
      remarks: g.remarks
    }));

    // Invoke smart AI algorithm
    const advice = await aiService.generatePerformanceInsights(student.user.name, gradesStats, attendanceStats);
    res.json({ success: true, advice });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData,
  scanQrAttendance,
  getStudentTimetable,
  getStudentNotes,
  getStudentAssignments,
  submitAssignment,
  getStudentGrades,
  submitComplaint,
  getComplaints,
  getPlacements,
  applyForPlacement,
  getAiInsights
};
