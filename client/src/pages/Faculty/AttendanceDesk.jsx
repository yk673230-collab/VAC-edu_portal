import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import { FiCheckCircle, FiXCircle, FiPlay, FiSquare, FiList, FiTrendingUp } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const AttendanceDesk = () => {
  const location = useLocation();
  const socket = useSocket();
  
  const [subjects, setSubjects] = useState([]);
  const [selectedSub, setSelectedSub] = useState(location.state?.subjectId || '');
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({}); // studentId -> 'Present'/'Absent'
  
  // QR session state
  const [qrActive, setQrActive] = useState(false);
  const [qrToken, setQrToken] = useState('');
  const [attendanceId, setAttendanceId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load subject options
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await axios.get('/api/faculty/subjects');
        if (res.data.success) {
          setSubjects(res.data.subjects);
          if (!selectedSub && res.data.subjects.length > 0) {
            setSelectedSub(res.data.subjects[0]._id);
          }
        }
      } catch (error) {
        console.error('Failed to load subjects options:', error);
      }
    };
    fetchSubjects();
  }, []);

  // Load student list when subject changes
  useEffect(() => {
    if (!selectedSub) return;
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/faculty/subjects/${selectedSub}/students`);
        if (res.data.success) {
          setStudents(res.data.students);
          // Initialize records as Present by default
          const defaultRecs = {};
          res.data.students.forEach(s => {
            defaultRecs[s._id] = 'Present';
          });
          setRecords(defaultRecs);
        }
      } catch (error) {
        console.error('Failed to load class roster:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
    
    // Reset QR status when changing subjects
    setQrActive(false);
    setQrToken('');
    setAttendanceId('');
  }, [selectedSub]);

  // Listen to live socket events for QR check-ins
  useEffect(() => {
    if (socket && qrActive) {
      socket.on('attendance_updated', (data) => {
        // If the updated attendance sheet is the one we are running
        if (String(data.attendanceId) === String(attendanceId)) {
          // Update the local records states
          const updatedRecs = { ...records };
          data.records.forEach(r => {
            updatedRecs[r.student] = r.status;
          });
          setRecords(updatedRecs);
        }
      });

      return () => {
        socket.off('attendance_updated');
      };
    }
  }, [socket, qrActive, attendanceId, records]);

  // Toggle individual student status
  const toggleStatus = (id) => {
    setRecords(prev => ({
      ...prev,
      [id]: prev[id] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  // Submit manual attendance sheet
  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      const postRecords = Object.keys(records).map(key => ({
        student: key,
        status: records[key]
      }));

      const res = await axios.post('/api/faculty/attendance', {
        subjectId: selectedSub,
        records: postRecords
      });

      if (res.data.success) {
        alert('Attendance sheet registered successfully!');
      }
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  // Start QR session
  const handleStartQr = async () => {
    try {
      const res = await axios.post('/api/faculty/attendance/qr/start', {
        subjectId: selectedSub
      });
      if (res.data.success) {
        setQrToken(res.data.qrToken);
        setAttendanceId(res.data.attendanceId);
        setQrActive(true);
      }
    } catch (error) {
      console.error('QR start failed:', error);
    }
  };

  // Stop QR session
  const handleStopQr = async () => {
    try {
      const res = await axios.post('/api/faculty/attendance/qr/stop', {
        attendanceId
      });
      if (res.data.success) {
        setQrActive(false);
        setQrToken('');
        setAttendanceId('');
      }
    } catch (error) {
      console.error('QR stop failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Attendance Management Console" subtitle="Log classroom attendance records manually or launch QR check-ins" />

      {/* Select Subject */}
      <GlassCard className="py-4 px-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-80">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Select Active Subject</label>
          <select
            value={selectedSub}
            onChange={(e) => setSelectedSub(e.target.value)}
            disabled={qrActive}
            className="w-full py-2.5 px-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:opacity-50"
          >
            {subjects.map(s => (
              <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 self-end sm:self-auto mt-2">
          {!qrActive ? (
            <button
              onClick={handleStartQr}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all"
            >
              <FiPlay /> Launch QR Check-In
            </button>
          ) : (
            <button
              onClick={handleStopQr}
              className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-rose-600/20 active:scale-[0.98] transition-all animate-pulse"
            >
              <FiSquare /> Close QR Check-In
            </button>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* QR Code Presentation view */}
        {qrActive && (
          <GlassCard className="flex flex-col items-center justify-center p-8 space-y-4 border border-indigo-200/40 animate-fade-in lg:col-span-1">
            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">Class QR Token Screen</span>
            
            {/* Generate QR image URL */}
            <div className="p-3 bg-white border border-slate-100 rounded-2xl shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${qrToken}`}
                alt="Attendance QR"
                className="w-48 h-48 select-none"
              />
            </div>
            
            <p className="text-xs text-slate-400 text-center leading-relaxed">
              Have students log in to their portals and scan this QR code to mark themselves Present. Live counts will update below.
            </p>
          </GlassCard>
        )}

        {/* Student roster check-list */}
        <div className={qrActive ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <GlassCard className="p-0 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/30 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/10">
              <span className="text-sm font-bold flex items-center gap-2">
                <FiList className="text-indigo-600" /> Class Attendance Checklist
              </span>
              {!qrActive && (
                <button
                  onClick={handleSaveAttendance}
                  disabled={saving || students.length === 0}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow disabled:opacity-55"
                >
                  {saving ? 'Saving...' : 'Register Attendance Sheet'}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6"><SkeletonTable cols={3} rows={4} /></div>
              ) : students.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No students are currently registered in this subject's semester.</div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50/20 dark:bg-slate-800/10 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Roll Number</th>
                      <th className="px-6 py-3 text-right">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                    {students.map(s => {
                      const status = records[s._id] || 'Absent';
                      return (
                        <tr key={s._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/5 transition-colors">
                          <td className="px-6 py-3.5 font-medium">{s.user?.name}</td>
                          <td className="px-6 py-3.5 font-mono text-xs">{s.rollNumber}</td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              onClick={() => !qrActive && toggleStatus(s._id)}
                              disabled={qrActive}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs border transition-all ${
                                status === 'Present'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/30 text-rose-600 dark:text-rose-400'
                              } ${qrActive ? 'cursor-default' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
                            >
                              {status === 'Present' ? (
                                <>
                                  <FiCheckCircle className="w-3.5 h-3.5" /> Present
                                </>
                              ) : (
                                <>
                                  <FiXCircle className="w-3.5 h-3.5" /> Absent
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
};

export default AttendanceDesk;
