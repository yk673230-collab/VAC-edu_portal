import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiAward, FiCpu } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Grades = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI insights states
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/student/grades');
      if (res.data.success) {
        setGrades(res.data.grades);
      }
    } catch (error) {
      console.error('Failed to load academic grades:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const fetchAiInsights = async () => {
    try {
      setAiLoading(true);
      setAiError(null);
      setAiAdvice('');
      
      const res = await axios.get('/api/student/ai-insights');
      if (res.data.success) {
        setAiAdvice(res.data.advice);
      }
    } catch (error) {
      setAiError('Failed to synchronize with Academic AI engine.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6"><SkeletonTable rows={4} cols={4} /></div>;
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Academic Scores & Grades" subtitle="View mid-semester evaluations, final marks card, and consulting metrics" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Grades Card table */}
        <GlassCard className="lg:col-span-2 space-y-4">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <FiAward className="text-indigo-600" /> Academic Grades Card
          </h4>

          {grades.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No grades recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="px-4 py-3">Examination</th>
                    <th className="px-4 py-3">Subject Name</th>
                    <th className="px-4 py-3">Marks Scored</th>
                    <th className="px-4 py-3">Remarks Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/25">
                  {grades.map((g) => {
                    const maxMarks = g.exam?.maxMarks || 100;
                    return (
                      <tr key={g._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                        <td className="px-4 py-3 font-semibold">{g.exam?.title}</td>
                        <td className="px-4 py-3">{g.subject?.name}</td>
                        <td className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          {g.marksObtained} / {maxMarks}
                        </td>
                        <td className="px-4 py-3 text-slate-400 leading-normal max-w-xs">{g.remarks || 'No remarks'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>

        {/* AI advisor panel */}
        <GlassCard className="lg:col-span-1 space-y-4 border border-indigo-200/20">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <FiCpu className="text-indigo-600" /> AI Academic Consultant
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            EduSync's AI engine analyzes your class grades and attendance sheets to draft highly customized action steps.
          </p>

          <button
            onClick={fetchAiInsights}
            disabled={aiLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98]"
          >
            {aiLoading ? 'Analyzing Performance...' : 'Consult AI Advisor'}
          </button>

          {aiAdvice && (
            <div className="p-4 bg-slate-100/50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/35 dark:border-slate-800/25 text-xs text-slate-655 dark:text-slate-400 leading-relaxed font-sans prose dark:prose-invert max-h-[300px] overflow-y-auto pr-2">
              <div className="whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: aiAdvice.replace(/\n/g, '<br />') }} />
            </div>
          )}

          {aiError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs">
              ⚠️ {aiError}
            </div>
          )}
        </GlassCard>

      </div>
    </div>
  );
};

export default Grades;
