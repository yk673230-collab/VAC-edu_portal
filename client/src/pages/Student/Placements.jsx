import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiBriefcase, FiCheckCircle, FiSearch } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Placements = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [applySuccess, setApplySuccess] = useState(null); // jobId

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/placements');
      if (res.data.success) {
        setJobs(res.data.placements);
      }
    } catch (error) {
      console.error('Failed to load job listings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApply = async (id) => {
    try {
      const res = await axios.post(`/api/student/placements/${id}/apply`);
      if (res.data.success) {
        setApplySuccess(id);
        setTimeout(() => setApplySuccess(null), 3000);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit job application.');
    }
  };

  const filtered = jobs.filter(j =>
    j.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Campus Placements Board" subtitle="Apply for active corporate placement drives and track application statuses" />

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
        <SkeletonTable rows={3} cols={4} />
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No active placement drives announced.</GlassCard>
      ) : (
        <div className="space-y-6">
          {filtered.map((job) => {
            const isApplied = job.applied;
            return (
              <GlassCard key={job._id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 gap-6 border border-slate-200/35">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center rounded-xl font-bold flex-shrink-0">
                    <FiBriefcase className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-base">{job.companyName}</h4>
                      {isApplied && (
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          job.applicationStatus === 'Placed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : job.applicationStatus === 'Shortlisted'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                            : job.applicationStatus === 'Rejected'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800/40 dark:text-slate-400'
                        }`}>
                          {job.applicationStatus}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-350">{job.jobTitle} • {job.salaryPackage}</p>
                    <p className="text-xs text-slate-400 leading-normal max-w-xl">{job.description || 'No description listed.'}</p>
                    <div className="pt-2 text-[10px] text-slate-400 flex items-center gap-4">
                      <span><strong>Eligibility:</strong> {job.eligibility}</span>
                      <span><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 self-end md:self-auto flex items-center gap-2">
                  {applySuccess === job._id && (
                    <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                      <FiCheckCircle /> Applied!
                    </span>
                  )}
                  {isApplied ? (
                    <button
                      disabled
                      className="px-4 py-2 bg-slate-100 text-slate-400 dark:bg-slate-800/40 dark:text-slate-600 rounded-xl text-xs font-bold"
                    >
                      Applied
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApply(job._id)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Placements;
