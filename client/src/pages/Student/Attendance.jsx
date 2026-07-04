import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDownload, FiCheck, FiCpu, FiFileText } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Attendance = () => {
  const [subjectRecords, setSubjectRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // QR scanner token state
  const [qrToken, setQrToken] = useState('');
  const [scanMessage, setScanMessage] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [scanning, setScanning] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/dashboard');
      if (res.data.success && res.data.stats?.subjectRecords) {
        setSubjectRecords(res.data.stats.subjectRecords);
      }
    } catch (error) {
      console.error('Failed to load attendance records:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQrSubmit = async (e) => {
    e.preventDefault();
    if (!qrToken.trim()) return;
    try {
      setScanning(true);
      setScanMessage(null);
      setScanError(null);
      
      const res = await axios.post('/api/student/attendance/qr-scan', { qrToken });
      if (res.data.success) {
        setScanMessage(res.data.message);
        setQrToken('');
        loadData(); // Reload stats
      }
    } catch (error) {
      setScanError(error.response?.data?.message || 'Failed to scan check-in token.');
    } finally {
      setScanning(false);
    }
  };

  const triggerExport = () => {
    window.open('/api/student/attendance/export');
  };

  if (loading) {
    return <div className="p-6"><SkeletonTable rows={4} cols={3} /></div>;
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Attendance Sheet Log" subtitle="Monitor subject lecture counts, shortages limits, and check-in via QR codes">
        <button
          onClick={triggerExport}
          className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 px-4 py-2 rounded-xl text-xs font-bold transition-all"
        >
          <FiDownload /> Download PDF Summary
        </button>
      </SectionHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* QR Code Check-in card */}
        <GlassCard className="lg:col-span-1 space-y-4 border border-indigo-200/20">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <FiCpu className="text-indigo-600" /> Live Classroom Check-in
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            If your instructor has started a QR attendance session on the smart desk, enter the check-in token code below to log your presence.
          </p>

          <form onSubmit={handleQrSubmit} className="space-y-3">
            <input
              type="text"
              required
              placeholder="e.g. 5f4e9a3b2c1d..."
              value={qrToken}
              onChange={(e) => setQrToken(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
            <button
              type="submit"
              disabled={scanning}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98]"
            >
              {scanning ? 'Verifying Token...' : 'Register Attendance'}
            </button>
          </form>

          {scanMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-1.5">
              <FiCheck /> {scanMessage}
            </div>
          )}

          {scanError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs">
              ⚠️ {scanError}
            </div>
          )}
        </GlassCard>

        {/* Attendance Listing */}
        <GlassCard className="lg:col-span-2 space-y-6">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <FiFileText className="text-indigo-600" /> Subject-wise Analytics
          </h4>

          {subjectRecords.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No attendance records loaded.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {subjectRecords.map((rec) => (
                <div key={rec._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <strong className="text-sm font-semibold">{rec.name}</strong>
                    <p className="text-xs text-slate-400 font-mono">{rec.code} • {rec.present} of {rec.total} Lectures</p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-32 bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${rec.percentage}%` }}
                        className={`h-full rounded-full ${
                          rec.percentage >= 75
                            ? 'bg-emerald-500'
                            : 'bg-rose-500'
                        }`}
                      ></div>
                    </div>
                    <span className={`text-sm font-bold w-12 text-right ${
                      rec.percentage >= 75 ? 'text-emerald-500' : 'text-rose-500'
                    }`}>
                      {rec.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

      </div>
    </div>
  );
};

export default Attendance;
