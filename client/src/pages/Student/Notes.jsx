import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiFolder, FiExternalLink, FiSearch } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/notes');
      if (res.data.success) {
        setNotes(res.data.notes);
      }
    } catch (error) {
      console.error('Failed to load shared notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (note.subject?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (note.faculty?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Course Notes Shared Vault" subtitle="Access course syllabus guides, presentation slides, and notes uploaded by faculty" />

      <GlassCard className="py-4 px-6">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by topic, subject, or professor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      {loading ? (
        <SkeletonTable rows={3} cols={4} />
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center text-slate-400">No notes shared for your active courses.</GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((note) => (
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
                    Download Note <FiExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-slate-350">No link</span>
                )}
                <div className="text-right">
                  <p className="font-semibold text-slate-550 dark:text-slate-350 truncate max-w-[100px]">{note.faculty?.name || 'Faculty'}</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">{new Date(note.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notes;
