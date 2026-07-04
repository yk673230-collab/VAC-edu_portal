import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDownload, FiDollarSign, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const FeeReceipts = () => {
  const [feeRecords, setFeeRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeeRecords = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/dashboard');
      if (res.data.success) {
        // Fetch student profile structure from dashboard stats
        const profile = await axios.get('/api/auth/me');
        if (profile.data.success) {
          setFeeRecords(profile.data.profile.feeRecords || []);
        }
      }
    } catch (error) {
      console.error('Failed to load fee summaries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeRecords();
  }, []);

  const downloadReceipt = async (recordId, title) => {
    try {
      // Direct file download trigger using blob headers
      const res = await axios.get(`/api/student/fees/${recordId}/receipt`, {
        responseType: 'blob'
      });
      
      const file = new Blob([res.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `receipt_${title.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to generate receipt PDF. Try again.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Fee Records & Billing" subtitle="View invoice heads, payment statuses, and download official receipts" />

      <GlassCard className="p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/30 bg-slate-50/50 dark:bg-slate-900/10">
          <span className="text-sm font-bold flex items-center gap-2">
            <FiDollarSign className="text-indigo-600" /> Account Statement Invoices
          </span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={5} rows={3} /></div>
          ) : feeRecords.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No invoices have been allocated to your account yet.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/20 dark:bg-slate-800/10 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                  <th className="px-6 py-3.5">Invoice Title</th>
                  <th className="px-6 py-3.5">Amount Due</th>
                  <th className="px-6 py-3.5">Amount Paid</th>
                  <th className="px-6 py-3.5">Due Date</th>
                  <th className="px-6 py-3.5">Payment Status</th>
                  <th className="px-6 py-3.5 text-right">Invoice Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                {feeRecords.map(rec => (
                  <tr key={rec._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5 transition-colors">
                    <td className="px-6 py-4 font-semibold">{rec.title}</td>
                    <td className="px-6 py-4">INR {rec.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">INR {rec.paidAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 font-mono text-xs flex items-center gap-1 mt-1 text-slate-400">
                      <FiCalendar /> {new Date(rec.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                        rec.status === 'Paid'
                          ? 'bg-emerald-100/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                          : rec.status === 'Partial'
                          ? 'bg-amber-100/50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-100/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {rec.paidAmount > 0 ? (
                        <button
                          onClick={() => downloadReceipt(rec._id, rec.title)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          <FiDownload /> Download Receipt
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 flex items-center justify-end gap-1">
                          <FiAlertCircle /> Receipt Unavailable
                        </span>
                      )}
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

export default FeeReceipts;
