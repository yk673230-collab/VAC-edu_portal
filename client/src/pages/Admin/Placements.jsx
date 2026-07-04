import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiBriefcase, FiX, FiSearch, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Placements = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Expand panel per placement
  const [expandedId, setExpandedId] = useState(null);

  // Modal State
  const [isOpen, setIsOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/placements');
      if (res.data.success) {
        setPlacements(res.data.placements);
      }
    } catch (error) {
      console.error('Failed to load placements drive registry:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    reset({ companyName: '', jobTitle: '', salaryPackage: '', eligibility: '', deadline: '', description: '' });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const res = await axios.post('/api/admin/placements', data);
      if (res.data.success) {
        setIsOpen(false);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to announce placement drive.');
    }
  };

  const updateApplicantStatus = async (placementId, studentId, status) => {
    try {
      const res = await axios.put(`/api/admin/placements/${placementId}/status`, {
        studentId,
        status
      });
      if (res.data.success) {
        loadData();
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const filtered = placements.filter(p =>
    p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Placement Officer Panel" subtitle="Announce corporate job postings and manage student selection pipelines">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Announce Job Drive
        </button>
      </SectionHeader>

      <GlassCard className="py-4 px-6">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company or job title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      {loading ? (
        <SkeletonTable rows={4} cols={5} />
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No active placement drives announced.</GlassCard>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => {
            const isExpanded = expandedId === job._id;
            return (
              <GlassCard key={job._id} className="p-0 overflow-hidden border border-slate-200/30">
                {/* Header Summary */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : job._id)}
                  className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center rounded-xl font-bold">
                      <FiBriefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base">{job.companyName}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{job.jobTitle} • {job.salaryPackage}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 text-right">
                    <div className="hidden sm:block">
                      <p className="text-xs text-slate-400">Eligibility Limit</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{job.eligibility}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Applications</p>
                      <p className="text-xs font-bold text-slate-750 dark:text-slate-350 mt-0.5">
                        {job.applicants?.length || 0} Students
                      </p>
                    </div>
                    {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {/* Expanded details & applicants list */}
                {isExpanded && (
                  <div className="border-t border-slate-200/40 dark:border-slate-800/30 bg-slate-50/50 dark:bg-slate-900/10 p-6 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Job Description</span>
                      <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{job.description || 'No description listed.'}</p>
                    </div>

                    <div className="space-y-4">
                      <h5 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Applicant Management</h5>
                      {(!job.applicants || job.applicants.length === 0) ? (
                        <p className="text-xs text-slate-400 py-2">No students have applied for this drive yet.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-100/50 dark:bg-slate-800/30 text-slate-400 font-semibold border-b border-slate-200/50 dark:border-slate-800/20">
                                <th className="px-4 py-2">Student Name</th>
                                <th className="px-4 py-2">Roll Number</th>
                                <th className="px-4 py-2">Applied On</th>
                                <th className="px-4 py-2">Workflow Status</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/30 dark:divide-slate-800/10">
                              {job.applicants.map((app) => {
                                const std = app.student;
                                if (!std) return null;
                                return (
                                  <tr key={app._id} className="hover:bg-slate-100/30 dark:hover:bg-slate-800/5">
                                    <td className="px-4 py-3 font-semibold">{std.user?.name || 'Academic student'}</td>
                                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{std.rollNumber}</td>
                                    <td className="px-4 py-3">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                        app.status === 'Placed'
                                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                          : app.status === 'Shortlisted'
                                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                                          : app.status === 'Rejected'
                                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800/40 dark:text-slate-400'
                                      }`}>
                                        {app.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      <select
                                        value={app.status}
                                        onChange={(e) => updateApplicantStatus(job._id, std._id, e.target.value)}
                                        className="py-1 px-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 focus:outline-none"
                                      >
                                        <option value="Applied">Applied</option>
                                        <option value="Shortlisted">Shortlisted</option>
                                        <option value="Placed">Placed</option>
                                        <option value="Rejected">Rejected</option>
                                      </select>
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
              <h3 className="text-lg font-bold">Announce Placement Drive</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google India"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('companyName')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Job Title / Designation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Associate Software Engineer"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('jobTitle')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Salary Package (LPA)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 18 LPA"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('salaryPackage')}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Application Deadline</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('deadline')}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Eligibility Criteria</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CGPA >= 8.0, CSE/ECE only"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('eligibility')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Job Description / Brief details</label>
                <textarea
                  placeholder="Description of role and requirements..."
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

export default Placements;
