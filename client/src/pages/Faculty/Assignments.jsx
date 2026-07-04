import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiFileText, FiX, FiSearch, FiChevronDown, FiChevronUp, FiExternalLink, FiCheck } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Expand panel to view submissions
  const [expandedId, setExpandedId] = useState(null);

  // Modal State
  const [isOpen, setIsOpen] = useState(false);

  // Grading states
  const [gradingPayload, setGradingPayload] = useState({}); // submissionId -> { marksObtained, feedback }
  const [gradeSuccess, setGradeSuccess] = useState(null); // submissionId

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const [resAss, resSubs] = await Promise.all([
        axios.get('/api/faculty/assignments'),
        axios.get('/api/faculty/subjects')
      ]);

      if (resAss.data.success) {
        setAssignments(resAss.data.assignments);
        
        // Initialize grading payloads
        const payloads = {};
        resAss.data.assignments.forEach(a => {
          (a.submissions || []).forEach(sub => {
            payloads[sub._id] = {
              marksObtained: sub.marksObtained >= 0 ? sub.marksObtained : 0,
              feedback: sub.feedback || ''
            };
          });
        });
        setGradingPayload(payloads);
      }
      if (resSubs.data.success) setSubjects(resSubs.data.subjects);
    } catch (error) {
      console.error('Failed to load assignments directory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    reset({ title: '', description: '', subjectId: '', dueDate: '', maxMarks: 20 });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const res = await axios.post('/api/faculty/assignments', data);
      if (res.data.success) {
        setIsOpen(false);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to assign homework.');
    }
  };

  const handleGradingChange = (subId, field, value) => {
    setGradingPayload(prev => ({
      ...prev,
      [subId]: {
        ...prev[subId],
        [field]: field === 'marksObtained' ? Number(value) : value
      }
    }));
  };

  const submitGrade = async (assignmentId, submissionId) => {
    const payload = gradingPayload[submissionId];
    if (!payload) return;
    try {
      const res = await axios.put(`/api/faculty/assignments/${assignmentId}/grade`, {
        submissionId,
        marksObtained: payload.marksObtained,
        feedback: payload.feedback
      });

      if (res.data.success) {
        setGradeSuccess(submissionId);
        setTimeout(() => setGradeSuccess(null), 3000);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit grade.');
    }
  };

  const filtered = assignments.filter(a =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.subject?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Assignments Evaluation Office" subtitle="Post homework assignments, track class submissions, and log grading reviews">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Post Assignment
        </button>
      </SectionHeader>

      <GlassCard className="py-4 px-6">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by assignment title or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      {loading ? (
        <SkeletonTable rows={4} cols={5} />
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No assignments created yet.</GlassCard>
      ) : (
        <div className="space-y-4">
          {filtered.map((ass) => {
            const isExpanded = expandedId === ass._id;
            return (
              <GlassCard key={ass._id} className="p-0 overflow-hidden border border-slate-200/30">
                {/* Header info */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : ass._id)}
                  className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-50 dark:bg-purple-950/40 border border-purple-200/20 text-purple-600 dark:text-purple-400 flex items-center justify-center rounded-xl font-bold">
                      <FiFileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base">{ass.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {ass.subject?.name} • Max Marks: {ass.maxMarks}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 text-right">
                    <div className="hidden sm:block">
                      <p className="text-xs text-slate-400">Due Date</p>
                      <p className="text-xs font-semibold text-rose-500 mt-0.5">
                        {new Date(ass.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Submissions Status</p>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                        {ass.submissions?.length || 0} Submitted
                      </p>
                    </div>
                    {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {/* Expanded submissions list */}
                {isExpanded && (
                  <div className="border-t border-slate-200/40 dark:border-slate-800/30 bg-slate-50/50 dark:bg-slate-900/10 p-6 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assignment Description</span>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{ass.description || 'No description provided.'}</p>
                    </div>

                    <div className="space-y-4">
                      <h5 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Submitted Homeworks List</h5>
                      {(!ass.submissions || ass.submissions.length === 0) ? (
                        <p className="text-xs text-slate-400 py-2">No students have submitted solutions yet.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-100/50 dark:bg-slate-800/30 text-slate-400 font-semibold border-b border-slate-200/50 dark:border-slate-800/20">
                                <th className="px-4 py-2">Student Name</th>
                                <th className="px-4 py-2">Roll Number</th>
                                <th className="px-4 py-2">Submitted On</th>
                                <th className="px-4 py-2">File URL</th>
                                <th className="px-4 py-2">Marks (/{ass.maxMarks})</th>
                                <th className="px-4 py-2">Feedback Notes</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/30 dark:divide-slate-800/10">
                              {ass.submissions.map((sub) => {
                                const payload = gradingPayload[sub._id] || { marksObtained: 0, feedback: '' };
                                return (
                                  <tr key={sub._id} className="hover:bg-slate-100/30 dark:hover:bg-slate-800/5">
                                    <td className="px-4 py-3 font-semibold">{sub.student?.user?.name || 'Class Student'}</td>
                                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{sub.student?.rollNumber}</td>
                                    <td className="px-4 py-3">{new Date(sub.submittedAt).toLocaleDateString()}</td>
                                    <td className="px-4 py-3">
                                      <a
                                        href={sub.fileUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                                      >
                                        Solution <FiExternalLink className="w-3 h-3" />
                                      </a>
                                    </td>
                                    <td className="px-4 py-3">
                                      <input
                                        type="number"
                                        min="0"
                                        max={ass.maxMarks}
                                        value={payload.marksObtained}
                                        onChange={(e) => handleGradingChange(sub._id, 'marksObtained', e.target.value)}
                                        className="w-16 px-1.5 py-1 border border-slate-200 dark:border-slate-800 rounded font-bold"
                                      />
                                    </td>
                                    <td className="px-4 py-3">
                                      <input
                                        type="text"
                                        placeholder="Add feedback..."
                                        value={payload.feedback}
                                        onChange={(e) => handleGradingChange(sub._id, 'feedback', e.target.value)}
                                        className="w-48 px-1.5 py-1 border border-slate-200 dark:border-slate-800 rounded"
                                      />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      <div className="flex items-center justify-end gap-2">
                                        {gradeSuccess === sub._id && (
                                          <span className="text-[10px] text-emerald-500 font-bold">Graded!</span>
                                        )}
                                        <button
                                          onClick={() => submitGrade(ass._id, sub._id)}
                                          className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] rounded font-bold transition-all active:scale-[0.98]"
                                        >
                                          Save
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Post Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">Post Assignment</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Subject Paper</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...register('subjectId')}
                >
                  <option value="">Select Subject</option>
                  {subjects.map(s => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Assignment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lab Project: Express routers"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('title')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Maximum Marks</label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('maxMarks')}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Submission Due Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                    {...register('dueDate')}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Task Description / Instructions</label>
                <textarea
                  placeholder="Describe homework task instructions..."
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('description')}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md"
                >
                  Confirm Posting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
