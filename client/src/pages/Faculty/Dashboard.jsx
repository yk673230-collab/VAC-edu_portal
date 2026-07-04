import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiCheckSquare, FiAward, FiBook, FiUsers, FiClock, FiActivity } from 'react-icons/fi';
import { KpiCard, SkeletonCard, GlassCard, SectionHeader } from '../../components/Reusable';
import { useNavigate } from 'react-router-dom';

const FacultyDashboard = () => {
  const [subjects, setSubjects] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      const [resSubs, resHist] = await Promise.all([
        axios.get('/api/faculty/subjects'),
        axios.get('/api/faculty/attendance/history')
      ]);

      if (resSubs.data.success) setSubjects(resSubs.data.subjects);
      if (resHist.data.success) setHistory(resHist.data.history);
    } catch (error) {
      console.error('Failed to load faculty dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  // Aggregate stats
  const totalClassesLog = history.length;
  const totalSubjects = subjects.length;

  return (
    <div className="space-y-6">
      <SectionHeader title="Faculty Desk Analytics" subtitle="Overview of your course allocations and teaching schedules" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <KpiCard
          title="Assigned Subjects"
          value={totalSubjects}
          icon={FiBook}
          description="Courses you lead this semester"
          color="indigo"
        />
        <KpiCard
          title="Classes Conducted"
          value={totalClassesLog}
          icon={FiCheckSquare}
          description="Logged attendance sheets"
          color="emerald"
        />
        <KpiCard
          title="Next Lecture Block"
          value="11:00 AM"
          icon={FiClock}
          description="Room 304 - Web Dev Lab"
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subject cards grid */}
        <div className="lg:col-span-2 space-y-4">
          <span className="text-sm font-bold block">Your Active Courses</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjects.length === 0 ? (
              <p className="text-sm text-slate-400">No subjects assigned yet.</p>
            ) : (
              subjects.map(sub => (
                <GlassCard key={sub._id} className="border border-slate-100 dark:border-slate-800/40 relative overflow-hidden flex flex-col justify-between h-[180px]">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                      {sub.code}
                    </span>
                    <h4 className="font-bold mt-2 text-base leading-snug">{sub.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">{sub.course?.name} (Sem {sub.semester})</p>
                  </div>
                  
                  <div className="flex gap-2 mt-4 pt-2 border-t border-slate-150 dark:border-slate-800/30">
                    <button
                      onClick={() => navigate('/faculty/attendance', { state: { subjectId: sub._id } })}
                      className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow transition-colors text-center"
                    >
                      Attendance Desk
                    </button>
                    <button
                      onClick={() => navigate('/faculty/grades', { state: { subjectId: sub._id } })}
                      className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold transition-colors text-center"
                    >
                      Record Grades
                    </button>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </div>

        {/* Attendance log sidebar */}
        <GlassCard className="h-full space-y-4">
          <span className="text-sm font-bold flex items-center gap-2">
            <FiActivity className="text-indigo-600" /> Recent Attendance History
          </span>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/40 overflow-y-auto max-h-[350px] pr-1">
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No attendance records logged yet.</p>
            ) : (
              history.map(item => (
                <div key={item._id} className="py-3 flex justify-between items-start text-xs">
                  <div>
                    <p className="font-semibold">{item.subject?.name}</p>
                    <p className="text-slate-400 mt-0.5">{new Date(item.date).toLocaleDateString()}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100/50 dark:bg-emerald-950/20 text-emerald-600 font-bold text-[10px]">
                    {item.records?.filter(r => r.status === 'Present').length} Present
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

export default FacultyDashboard;
