import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiCheckSquare, FiDollarSign, FiFileText, FiBell, FiCamera, FiAward, FiCpu } from 'react-icons/fi';
import { KpiCard, SkeletonCard, GlassCard, SectionHeader } from '../../components/Reusable';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrInput, setQrInput] = useState('');
  const [scanResult, setScanResult] = useState('');
  const [scanning, setScanning] = useState(false);
  const [aiInsight, setAiInsight] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (error) {
      console.error('Failed to load student dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const triggerMockScan = async () => {
    if (!qrInput) return alert('Please enter a QR code token first!');
    try {
      setScanning(true);
      setScanResult('');
      const res = await axios.post('/api/student/attendance/qr-scan', { qrToken: qrInput });
      if (res.data.success) {
        setScanResult('✅ Attendance Marked Present Successfully!');
        loadDashboard();
      }
    } catch (error) {
      setScanResult(`❌ Error: ${error.response?.data?.message || 'Invalid Session Token'}`);
    } finally {
      setScanning(false);
    }
  };

  const getAiFeedback = async () => {
    try {
      setLoadingAi(true);
      setAiInsight('');
      const res = await axios.get('/api/student/ai-insights');
      if (res.data.success) {
        setAiInsight(res.data.advice);
      }
    } catch (error) {
      console.error('AI request failed:', error);
      setAiInsight('Could not connect to AI advisor. Try again.');
    } finally {
      setLoadingAi(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const { stats, hostel, transport, recentNotices, recentGrades } = data || {};

  // Score Chart Configuration
  const gradesChartData = {
    labels: recentGrades?.map(g => g.subject?.code) || [],
    datasets: [{
      label: 'Exam Grades Obtained',
      data: recentGrades?.map(g => g.marksObtained) || [],
      borderColor: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      borderWidth: 2,
      tension: 0.3,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 0, max: 100 }
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Your Student Portal" subtitle="Track classes, marks, fee details, and AI recommendations" />

      {/* KPI stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <KpiCard
          title="Attendance Score"
          value={`${stats?.attendancePercent || 0}%`}
          icon={FiCheckSquare}
          description="Classes check-ins status"
          color="indigo"
        />
        <KpiCard
          title="Hostel Room"
          value={hostel ? `${hostel.name} - ${hostel.room}` : 'None Allocated'}
          icon={FiDollarSign}
          description="Living quarter assignment"
          color="amber"
        />
        <KpiCard
          title="Outstanding Bills"
          value={`INR ${(stats?.feeOutstanding || 0).toLocaleString()}`}
          icon={FiFileText}
          description="Fee arrears this semester"
          color="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* QR Attendance & AI desk */}
        <div className="space-y-6">
          
          {/* Simulated QR scanner */}
          <GlassCard className="space-y-4">
            <span className="text-sm font-bold flex items-center gap-2">
              <FiCamera className="text-indigo-600" /> Simulated QR Attendance Scanner
            </span>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                To check in via QR, copy the QR token shown on the faculty attendance screen and paste it below.
              </p>
              <input
                type="text"
                placeholder="Paste QR Code Token here..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <button
                onClick={triggerMockScan}
                disabled={scanning}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow transition-all active:scale-[0.98]"
              >
                {scanning ? 'Checking Token...' : 'Scan QR Code'}
              </button>
              
              {scanResult && (
                <p className="text-xs font-semibold text-center mt-2 animate-fade-in">{scanResult}</p>
              )}
            </div>
          </GlassCard>

          {/* AI insights desk */}
          <GlassCard className="space-y-4">
            <span className="text-sm font-bold flex items-center gap-2">
              <FiCpu className="text-indigo-600" /> AI Academic Performance Advisor
            </span>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                EduSync AI analyzes your grades and class attendance records to give personal feedback.
              </p>
              <button
                onClick={getAiFeedback}
                disabled={loadingAi}
                className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg transition-all active:scale-[0.98]"
              >
                {loadingAi ? 'AI Analyzing...' : 'Generate AI Advice'}
              </button>
              
              {aiInsight && (
                <div className="mt-3 p-4 rounded-xl bg-indigo-50/20 dark:bg-indigo-950/15 border border-indigo-200/30 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-h-52 overflow-y-auto pr-1">
                  <div className="markdown-body" dangerouslySetInnerHTML={{ __html: aiInsight.replace(/\n/g, '<br/>') }}></div>
                </div>
              )}
            </div>
          </GlassCard>

        </div>

        {/* Academic chart & notices */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Marks Progress */}
          <GlassCard className="h-[250px] flex flex-col justify-between">
            <span className="text-sm font-bold flex items-center gap-2">
              <FiAward className="text-indigo-600" /> Recent Test Scores (Out of 100)
            </span>
            <div className="flex-1 relative mt-4">
              {recentGrades?.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">No grades registered.</div>
              ) : (
                <Line data={gradesChartData} options={chartOptions} />
              )}
            </div>
          </GlassCard>

          {/* Notice Board */}
          <GlassCard className="space-y-4">
            <span className="text-sm font-bold flex items-center gap-2">
              <FiBell className="text-indigo-600" /> Notice Bulletin Board
            </span>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {recentNotices?.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No notices posted.</p>
              ) : (
                recentNotices?.map(notice => (
                  <div key={notice._id} className="py-3 text-xs">
                    <h5 className="font-semibold text-slate-800 dark:text-slate-200">{notice.title}</h5>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{notice.content}</p>
                    <span className="text-[10px] text-slate-400 block mt-2">
                      Posted on {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
