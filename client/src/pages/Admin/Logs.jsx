import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiActivity } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/logs');
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter lists
  const filtered = logs.filter(log => {
    const matchesSearch =
      (log.action || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.details || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.user?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesAction = selectedAction ? log.action === selectedAction : true;
    return matchesSearch && matchesAction;
  });

  // Extract unique actions for filter options
  const uniqueActions = [...new Set(logs.map(l => l.action))];

  return (
    <div className="space-y-6">
      <SectionHeader title="Administrative Security Audit Logs" subtitle="Review system transactions, user logins, and database alterations" />

      {/* Filter and Search Bar */}
      <GlassCard className="py-4 px-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by action, details, user..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
        <div className="w-full md:w-56">
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="w-full py-2 px-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-500"
          >
            <option value="">All Actions</option>
            {uniqueActions.map((action, idx) => (
              <option key={idx} value={action}>{action}</option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* Logs Table */}
      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={5} rows={6} /></div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No logs found matching your criteria.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                  <th className="px-6 py-4">Action Event</th>
                  <th className="px-6 py-4">Detailed Description</th>
                  <th className="px-6 py-4">Operator Name</th>
                  <th className="px-6 py-4">Portal Role</th>
                  <th className="px-6 py-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40 font-mono text-xs">
                {filtered.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400">{log.action}</td>
                    <td className="px-6 py-4 text-slate-655 dark:text-slate-350 font-sans max-w-sm break-words">{log.details}</td>
                    <td className="px-6 py-4 font-sans font-semibold">{log.user?.name || 'System / Seed'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        log.user?.role === 'admin'
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                          : log.user?.role === 'faculty'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                      }`}>
                        {log.user?.role || 'SYSTEM'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-400 font-sans">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default Logs;
