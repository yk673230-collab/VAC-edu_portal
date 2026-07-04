import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiTrash2, FiSearch, FiX, FiBell } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isOpen, setIsOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/notices');
      if (res.data.success) {
        setNotices(res.data.notices);
      }
    } catch (error) {
      console.error('Failed to load notices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    reset({ title: '', content: '', audience: 'All' });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const res = await axios.post('/api/admin/notices', data);
      if (res.data.success) {
        setIsOpen(false);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to publish notice.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this notice? It will disappear from all user dashboards.')) {
      try {
        const res = await axios.delete(`/api/admin/notices/${id}`);
        if (res.data.success) {
          loadData();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  const filtered = notices.filter(n =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Campus Notices" subtitle="Publish announcements, guidelines, and event notices to students/staff">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Create Announcement
        </button>
      </SectionHeader>

      <GlassCard className="py-4 px-6 flex items-center justify-between">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search notice titles or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      {/* Grid listing notices for dashboard look */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="animate-pulse h-32"></GlassCard>
          <GlassCard className="animate-pulse h-32"></GlassCard>
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No announcements posted.</GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((n) => (
            <GlassCard key={n._id} className="flex flex-col justify-between space-y-4 border border-slate-200/20 relative">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-base pr-8">{n.title}</h4>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold absolute top-6 right-6 ${
                    n.audience === 'All'
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                      : n.audience === 'Faculty'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                  }`}>
                    To: {n.audience}
                  </span>
                </div>
                <p className="text-xs text-slate-550 dark:text-slate-450 leading-relaxed whitespace-pre-wrap">{n.content}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 text-[11px] text-slate-400">
                <span>
                  Posted by <strong className="text-slate-500 dark:text-slate-300">{n.createdBy?.name || 'Academic Office'}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                  <button
                    onClick={() => handleDelete(n._id)}
                    className="p-1 rounded bg-slate-105 hover:bg-rose-50 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">Publish Notice</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Notice Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. End Semester Exam Registration open"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('title')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Target Audience</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...register('audience')}
                >
                  <option value="All">All Users</option>
                  <option value="Faculty">Faculty Only</option>
                  <option value="Student">Students Only</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Content / Announcement Details</label>
                <textarea
                  required
                  placeholder="Type notice description..."
                  rows="4"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('content')}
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
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notices;
