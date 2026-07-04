import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiTrash2, FiFolder, FiX, FiExternalLink } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isOpen, setIsOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const [resNotes, resSubs] = await Promise.all([
        axios.get('/api/faculty/notes'),
        axios.get('/api/faculty/subjects')
      ]);

      if (resNotes.data.success) setNotes(resNotes.data.notes);
      if (resSubs.data.success) setSubjects(resSubs.data.subjects);
    } catch (error) {
      console.error('Failed to load shared notes vault:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    reset({ title: '', description: '', subjectId: '', fileUrl: '' });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const res = await axios.post('/api/faculty/notes', data);
      if (res.data.success) {
        setIsOpen(false);
        loadData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to share note.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this study note?')) {
      try {
        const res = await axios.delete(`/api/faculty/notes/${id}`);
        if (res.data.success) {
          loadData();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Notes Shared Vault" subtitle="Publish study materials, reference links, and lecture presentations">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Share Material
        </button>
      </SectionHeader>

      {loading ? (
        <SkeletonTable rows={3} cols={4} />
      ) : notes.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No notes shared yet.</GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((note) => (
            <GlassCard key={note._id} className="flex flex-col justify-between space-y-4 border border-slate-200/20">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    <FiFolder className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500">
                    {note.subject?.code}
                  </span>
                </div>
                <h4 className="font-bold text-base leading-tight pr-4">{note.title}</h4>
                <p className="text-xs text-slate-500 line-clamp-2">{note.description || 'No description provided.'}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/40 text-[11px] text-slate-400">
                {note.fileUrl ? (
                  <a
                    href={note.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    Open attachment <FiExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-slate-300">No link</span>
                )}
                <div className="flex items-center gap-2">
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  <button
                    onClick={() => handleDelete(note._id)}
                    className="p-1 rounded bg-slate-100/50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-colors"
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
              <h3 className="text-lg font-bold">Share Study Material</h3>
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
                <label className="text-xs font-semibold text-slate-400 uppercase">Material Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lecture 1: Complexity analysis"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('title')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Attachment URL (PDF, Drive, Github)</label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('fileUrl')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Brief Description</label>
                <textarea
                  placeholder="Details about what topics are covered..."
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
                  Publish & Share
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;
