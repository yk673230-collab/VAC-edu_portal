import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiFileText, FiSend, FiX, FiCheckCircle } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Submit modal/form state
  const [activeId, setActiveId] = useState(null); // assignmentId
  const [fileUrl, setFileUrl] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/assignments');
      if (res.data.success) {
        setAssignments(res.data.assignments);
      }
    } catch (error) {
      console.error('Failed to load assignments list:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openSubmitForm = (id) => {
    setFileUrl('');
    setActiveId(id);
  };

  const handleSolutionSubmit = async (e) => {
    e.preventDefault();
    if (!fileUrl.trim() || !activeId) return;
    try {
      setSubmitLoading(true);
      const res = await axios.post(`/api/student/assignments/${activeId}/submit`, { fileUrl });
      if (res.data.success) {
        setActiveId(null);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit assignment.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6"><SkeletonTable rows={4} cols={4} /></div>;
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Homework Submissions Desk" subtitle="Review class task sheets, submit solution URLs, and view evaluations feedback" />

      {assignments.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No academic assignments published.</GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assignments.map((ass) => {
            const isSubmitted = ass.submitted;
            const details = ass.submissionDetails || {};
            const isGraded = details.marksObtained >= 0;
            return (
              <GlassCard key={ass._id} className="flex flex-col justify-between space-y-4 border border-slate-200/35 relative">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base pr-8">{ass.title}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      isSubmitted
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                    }`}>
                      {isSubmitted ? 'Submitted' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold uppercase">{ass.subject?.name}</p>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{ass.description || 'No description instructions'}</p>
                </div>

                {/* Submissions results feedback */}
                {isSubmitted && (
                  <div className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-xl space-y-1.5 text-xs">
                    <p className="font-semibold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                      <FiCheckCircle className="text-emerald-500" /> Submitted on {new Date(details.submittedAt).toLocaleDateString()}
                    </p>
                    <a
                      href={details.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline inline-block truncate max-w-full"
                    >
                      Uploaded: {details.fileUrl}
                    </a>
                    {isGraded ? (
                      <div className="pt-1.5 border-t border-slate-200/40 dark:border-slate-850 space-y-1">
                        <p className="font-bold">Score: {details.marksObtained} / {ass.maxMarks}</p>
                        {details.feedback && (
                          <p className="text-slate-400 italic font-medium">Feedback: "{details.feedback}"</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Evaluation Pending</p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 text-[11px] text-slate-400">
                  <span className="font-medium text-slate-500">
                    Due: {new Date(ass.dueDate).toLocaleDateString()}
                  </span>
                  {!isSubmitted ? (
                    <button
                      onClick={() => openSubmitForm(ass._id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all active:scale-[0.98]"
                    >
                      <FiSend /> Submit Work
                    </button>
                  ) : (
                    <button
                      onClick={() => openSubmitForm(ass._id)}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      Resubmit Work
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {activeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">Submit Assignment Solution</h3>
              <button onClick={() => setActiveId(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSolutionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Solution file URL (Github / Drive link)</label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/..."
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md"
                >
                  {submitLoading ? 'Submitting...' : 'Upload Submission'}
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
