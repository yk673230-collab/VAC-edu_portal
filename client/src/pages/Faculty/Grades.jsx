import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSave, FiDownload, FiCheck, FiAward } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Grades = () => {
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({}); // studentId -> { marksObtained, remarks }
  
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        setLoading(true);
        const [resS, resE] = await Promise.all([
          axios.get('/api/faculty/subjects'),
          axios.get('/api/faculty/exams')
        ]);
        if (resS.data.success) setSubjects(resS.data.subjects);
        if (resE.data.success) setExams(resE.data.exams);
      } catch (error) {
        console.error('Failed to load gradebook prerequisites:', error);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  const loadGradesTable = async () => {
    if (!selectedSubject || !selectedExam) return;
    try {
      setTableLoading(true);
      setSaveSuccess(false);
      
      // Get all students enrolled in this subject's course/semester
      const resStds = await axios.get(`/api/faculty/subjects/${selectedSubject}/students`);
      // Get existing marks entered
      const resGrades = await axios.get(`/api/faculty/grades/${selectedSubject}/${selectedExam}`);
      
      if (resStds.data.success) {
        setStudents(resStds.data.students);
        
        // Map existing grades
        const gradeMap = {};
        resStds.data.students.forEach(s => {
          gradeMap[s._id] = { marksObtained: 0, remarks: '' };
        });
        
        if (resGrades.data.success && resGrades.data.grades) {
          resGrades.data.grades.forEach(g => {
            const studentId = g.student?._id || g.student;
            if (studentId) {
              gradeMap[studentId] = {
                marksObtained: g.marksObtained,
                remarks: g.remarks || ''
              };
            }
          });
        }
        
        setGrades(gradeMap);
      }
    } catch (error) {
      console.error('Failed to load marks worksheet:', error);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadGradesTable();
  }, [selectedSubject, selectedExam]);

  const handleGradeChange = (studentId, field, value) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: field === 'marksObtained' ? Number(value) : value
      }
    }));
  };

  const handleSave = async () => {
    if (!selectedSubject || !selectedExam) return;
    try {
      setTableLoading(true);
      const marksPayload = Object.keys(grades).map(studentId => ({
        student: studentId,
        marksObtained: grades[studentId].marksObtained,
        remarks: grades[studentId].remarks
      }));

      const res = await axios.post('/api/faculty/grades', {
        examId: selectedExam,
        subjectId: selectedSubject,
        marks: marksPayload
      });

      if (res.data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        loadGradesTable();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit marks sheet.');
    } finally {
      setTableLoading(false);
    }
  };

  const triggerExport = () => {
    if (!selectedSubject || !selectedExam) return;
    window.open(`/api/faculty/grades/${selectedSubject}/${selectedExam}/export`);
  };

  if (loading) {
    return <div className="p-6"><SkeletonTable rows={4} cols={4} /></div>;
  }

  const activeExamObj = exams.find(e => e._id === selectedExam);
  const maxMarks = activeExamObj ? activeExamObj.maxMarks : 100;

  return (
    <div className="space-y-6">
      <SectionHeader title="Gradebook Assessment Office" subtitle="Log academic scores, edit marks, and export worksheets to Excel" />

      {/* Selectors Bar */}
      <GlassCard className="py-4 px-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase">Assigned Subject Paper</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="">Select Subject</option>
            {subjects.map(s => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.code}) - Sem {s.semester}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase">Examination Head</label>
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <option value="">Select Exam</option>
            {exams.map(e => (
              <option key={e._id} value={e._id}>
                {e.title} ({e.type})
              </option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* Marks Sheet */}
      {selectedSubject && selectedExam && (
        <GlassCard className="p-0 overflow-hidden">
          <div className="p-6 border-b border-slate-200/40 dark:border-slate-800/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <FiAward className="text-indigo-600 w-5 h-5" /> Marks Ledger (Max: {maxMarks} Marks)
            </h4>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              {saveSuccess && (
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <FiCheck /> Marks saved successfully!
                </span>
              )}
              <button
                onClick={triggerExport}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 rounded-xl text-xs font-bold transition-all"
              >
                <FiDownload /> Export Excel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
              >
                <FiSave /> Save Ledger
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {tableLoading ? (
              <div className="p-6"><SkeletonTable cols={4} rows={3} /></div>
            ) : students.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No students enrolled in this course semester.</div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium font-sans">
                    <th className="px-6 py-4">Student Details</th>
                    <th className="px-6 py-4">Roll Number</th>
                    <th className="px-6 py-4">Marks Obtained (/{maxMarks})</th>
                    <th className="px-6 py-4">Teacher Feedback / Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                  {students.map(s => {
                    const grade = grades[s._id] || { marksObtained: 0, remarks: '' };
                    return (
                      <tr key={s._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                        <td className="px-6 py-4 font-semibold">{s.user?.name}</td>
                        <td className="px-6 py-4 font-mono text-xs">{s.rollNumber}</td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            min="0"
                            max={maxMarks}
                            value={grade.marksObtained}
                            onChange={(e) => handleGradeChange(s._id, 'marksObtained', e.target.value)}
                            className="w-24 px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 font-bold"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            placeholder="Feedback comment..."
                            value={grade.remarks}
                            onChange={(e) => handleGradeChange(s._id, 'remarks', e.target.value)}
                            className="w-full max-w-md px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </GlassCard>
      )}

      {!selectedSubject && !selectedExam && (
        <GlassCard className="p-8 text-center text-slate-400">
          Please select a subject and examination head to review or input marks.
        </GlassCard>
      )}
    </div>
  );
};

export default Grades;
