import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { FiUsers, FiDollarSign, FiHome, FiBell, FiActivity, FiFolder } from 'react-icons/fi';
import { KpiCard, SkeletonCard, GlassCard, SectionHeader } from '../../components/Reusable';

// Register ChartJS elements
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (error) {
      console.error('Failed to retrieve analytics metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const { studentCount, facultyCount, departmentCount, finances, hostel, recentLogs, recentNotices } = stats || {};

  // Financial Chart Configurations
  const financeData = {
    labels: ['Total Assigned', 'Collected', 'Pending'],
    datasets: [{
      label: 'Financial Accounting (INR)',
      data: [finances?.totalAssigned || 0, finances?.totalCollected || 0, finances?.totalPending || 0],
      backgroundColor: [
        'rgba(99, 102, 241, 0.65)',  // Indigo
        'rgba(16, 185, 129, 0.65)',  // Emerald
        'rgba(244, 63, 94, 0.65)'    // Rose
      ],
      borderColor: [
        '#6366F1',
        '#10B981',
        '#F43F5E'
      ],
      borderWidth: 1.5
    }]
  };

  // Hostel Chart Configuration
  const hostelData = {
    labels: ['Beds Occupied', 'Beds Available'],
    datasets: [{
      data: [hostel?.roomsOccupied || 0, (hostel?.totalRooms || 0) - (hostel?.roomsOccupied || 0)],
      backgroundColor: [
        'rgba(245, 158, 11, 0.65)',  // Amber
        'rgba(148, 163, 184, 0.2)'  // Slate
      ],
      borderColor: [
        '#F59E0B',
        'rgba(148, 163, 184, 0.4)'
      ],
      borderWidth: 1
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: document.body.classList.contains('dark') ? '#94A3B8' : '#475569',
          font: { size: 11 }
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Welcome Admin Dashboard" subtitle="EduSync live metrics and operational statuses" />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Total Students"
          value={studentCount || 0}
          icon={FiUsers}
          description="Active student enrollments"
          trend="+4.2%"
          color="indigo"
        />
        <KpiCard
          title="Total Faculty"
          value={facultyCount || 0}
          icon={FiUsers}
          description="Academic members list"
          trend="+1.8%"
          color="emerald"
        />
        <KpiCard
          title="Outstanding Fees"
          value={`INR ${(finances?.totalPending || 0).toLocaleString()}`}
          icon={FiDollarSign}
          description="Unpaid fee heads"
          trendType="down"
          color="rose"
        />
        <KpiCard
          title="Hostel Occupancy"
          value={`${hostel?.occupancyRate || 0}%`}
          icon={FiHome}
          description="Occupied beds summary"
          trend={`${hostel?.roomsOccupied || 0} Rooms`}
          color="amber"
        />
      </div>

      {/* Charts Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Finance breakdown chart */}
        <GlassCard className="lg:col-span-2 h-[350px] flex flex-col justify-between">
          <span className="text-sm font-bold block mb-4">Institutional Fee Cashflows</span>
          <div className="flex-1 relative">
            <Bar data={financeData} options={chartOptions} />
          </div>
        </GlassCard>

        {/* Hostel beds ratio chart */}
        <GlassCard className="h-[350px] flex flex-col justify-between">
          <span className="text-sm font-bold block mb-4">Hostel Rooms Distribution</span>
          <div className="flex-1 relative flex items-center justify-center">
            <Doughnut data={hostelData} options={chartOptions} />
          </div>
        </GlassCard>

      </div>

      {/* Tables and notifications grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Audit Logs */}
        <GlassCard className="space-y-4">
          <span className="text-sm font-bold flex items-center gap-2">
            <FiActivity className="text-indigo-600" /> Administrative Security Audit Logs
          </span>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/40 max-h-[300px] overflow-y-auto pr-2">
            {recentLogs?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No logs recorded yet.</p>
            ) : (
              recentLogs?.map((log) => (
                <div key={log._id} className="py-3 flex justify-between items-start text-xs">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {log.action}
                    </p>
                    <p className="text-slate-400 mt-0.5">{log.details}</p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] uppercase font-bold">
                      {log.user?.role || 'System'}
                    </span>
                    <span className="text-slate-400 mt-1">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        {/* Recent Notices */}
        <GlassCard className="space-y-4">
          <span className="text-sm font-bold flex items-center gap-2">
            <FiBell className="text-indigo-600" /> Active Campus Announcements
          </span>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/40 max-h-[300px] overflow-y-auto pr-2">
            {recentNotices?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No notices published.</p>
            ) : (
              recentNotices?.map((n) => (
                <div key={n._id} className="py-3 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-200">{n.title}</h5>
                  <p className="text-slate-500 dark:text-slate-400 mt-1 truncate">{n.content}</p>
                  <span className="text-[10px] text-slate-400 mt-2 block">
                    Posted on {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>

      </div>
    </div>
  );
};

export default AdminDashboard;
