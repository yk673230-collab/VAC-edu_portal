import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiMessageSquare, FiX, FiCheck } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isOpen, setIsOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/complaints');
      if (res.data.success) {
        setComplaints(res.data.complaints);
      }
    } catch (error) {
      console.error('Failed to load complaints registry:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    reset({ category: 'Others', title: '', description: '' });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const res = await axios.post('/api/student/complaints', data);
      if (res.data.success) {
        setIsOpen(false);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit complaint.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Complaints Resolution Desk" subtitle="Submit grievance reports and track institutional feedback updates">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> File Complaint
        </button>
      </SectionHeader>

      {loading ? (
        <SkeletonTable rows={3} cols={4} />
      ) : complaints.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No complaints registered by you.</GlassCard>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <GlassCard key={c._id} className="flex flex-col space-y-4 border border-slate-200/35 relative">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-base pr-8">{c.title}</h4>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    c.status === 'Resolved'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[10px] text-indigo-650 dark:text-indigo-400 font-bold uppercase">
                  <span>Category: {c.category}</span>
                  <span>Filed on {new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{c.description}</p>
              </div>

              {c.status === 'Resolved' && c.resolution && (
                <div className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-xl space-y-1 text-xs">
                  <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <FiCheck className="text-emerald-500" /> Administrative Resolution notes:
                  </p>
                  <p className="text-slate-450 italic font-medium">"{c.resolution}"</p>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">File Grievance Complaint</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Division Category</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...register('category')}
                >
                  <option value="Academics">Academics</option>
                  <option value="Hostel">Hostel Block</option>
                  <option value="Transport">Transport Line</option>
                  <option value="Fee">Fees Accounting</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Grievance Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wi-Fi router disconnection on 3rd floor Block A"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('title')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Detailed Description</label>
                <textarea
                  required
                  placeholder="Explain details of the issue..."
                  rows="4"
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
                  File Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Complaints;
