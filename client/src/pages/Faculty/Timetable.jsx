import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiCalendar, FiClock, FiMapPin } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Timetable = () => {
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTimetable = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/faculty/timetable');
        if (res.data.success) {
          // Group by Day
          const daysMap = {
            Monday: [],
            Tuesday: [],
            Wednesday: [],
            Thursday: [],
            Friday: [],
            Saturday: []
          };

          res.data.timetable.forEach(t => {
            if (daysMap[t.day]) {
              t.slots.forEach(slot => {
                daysMap[t.day].push({
                  courseName: t.course?.name,
                  semester: t.semester,
                  subjectCode: slot.subject?.code,
                  subjectName: slot.subject?.name,
                  time: slot.time,
                  classroom: slot.classroom
                });
              });
            }
          });

          setTimetable(daysMap);
        }
      } catch (error) {
        console.error('Failed to load faculty timetable:', error);
      } finally {
        setLoading(false);
      }
    };
    loadTimetable();
  }, []);

  const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  if (loading) {
    return <div className="p-6"><SkeletonTable rows={4} cols={3} /></div>;
  }

  const hasSlots = Object.values(timetable).some(arr => arr.length > 0);

  return (
    <div className="space-y-6">
      <SectionHeader title="Schedule Timetable" subtitle="Monitor your assigned subject lectures and lab schedules" />

      {!hasSlots ? (
        <GlassCard className="p-8 text-center text-slate-400">
          No class schedules mapped for your assigned subject courses.
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {daysList.map((day) => {
            const slots = timetable[day] || [];
            if (slots.length === 0) return null;
            return (
              <GlassCard key={day} className="space-y-4 border border-slate-200/30">
                <h4 className="font-bold text-sm text-indigo-600 dark:text-indigo-400 border-b border-slate-100 dark:border-slate-800/40 pb-2 flex items-center gap-2">
                  <FiCalendar /> {day}
                </h4>
                
                <div className="space-y-3">
                  {slots.map((slot, idx) => (
                    <div key={idx} className="p-3 bg-slate-100/50 dark:bg-slate-800/20 rounded-xl space-y-2 text-xs">
                      <div className="flex justify-between items-start">
                        <strong className="text-slate-800 dark:text-slate-200">{slot.subjectName} ({slot.subjectCode})</strong>
                      </div>
                      <p className="text-slate-400 font-medium">Course: {slot.courseName} (Sem {slot.semester})</p>
                      
                      <div className="flex items-center gap-4 text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <FiClock className="w-3.5 h-3.5" /> {slot.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiMapPin className="w-3.5 h-3.5" /> {slot.classroom}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Timetable;
