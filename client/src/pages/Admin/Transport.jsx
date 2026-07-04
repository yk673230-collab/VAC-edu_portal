import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiX } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Transport = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/transport');
      if (res.data.success) {
        setRoutes(res.data.transport);
      }
    } catch (error) {
      console.error('Failed to load transport routes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditMode(false);
    setEditingId(null);
    reset({ routeCode: '', vehicleNumber: '', driverName: '', driverContact: '', stopsInput: '', farePerSemester: 5000 });
    setIsOpen(true);
  };

  const openEditModal = (r) => {
    setEditMode(true);
    setEditingId(r._id);
    reset({
      routeCode: r.routeCode,
      vehicleNumber: r.vehicleNumber,
      driverName: r.driverName,
      driverContact: r.driverContact,
      stopsInput: (r.stops || []).join(', '),
      farePerSemester: r.farePerSemester
    });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      // Split stops by comma
      const stops = data.stopsInput ? data.stopsInput.split(',').map(s => s.trim()).filter(Boolean) : [];
      const payload = {
        routeCode: data.routeCode,
        vehicleNumber: data.vehicleNumber,
        driverName: data.driverName,
        driverContact: data.driverContact,
        stops,
        farePerSemester: Number(data.farePerSemester)
      };

      if (editMode) {
        const res = await axios.put(`/api/admin/transport/${editingId}`, payload);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      } else {
        const res = await axios.post('/api/admin/transport', payload);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit transport route.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transport line?')) {
      try {
        const res = await axios.delete(`/api/admin/transport/${id}`);
        if (res.data.success) {
          loadData();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  const filtered = routes.filter(r =>
    r.routeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.driverName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Transport Route Lines" subtitle="Configure campus shuttle schedules, vehicle licenses, and driver details">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Add Route Line
        </button>
      </SectionHeader>

      <GlassCard className="py-4 px-6 flex items-center justify-between">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by route code or driver name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={6} rows={3} /></div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No transport route lines active.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                  <th className="px-6 py-4">Route Code</th>
                  <th className="px-6 py-4">Vehicle Details</th>
                  <th className="px-6 py-4">Driver Details</th>
                  <th className="px-6 py-4">Stops Roster</th>
                  <th className="px-6 py-4">Fare Per Semester</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                {filtered.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">{r.routeCode}</td>
                    <td className="px-6 py-4 font-medium">{r.vehicleNumber}</td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">{r.driverName}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{r.driverContact}</p>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {(r.stops || []).map((stop, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-medium">
                            {stop}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">INR {r.farePerSemester.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(r)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-600 hover:text-indigo-600 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-colors"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(r._id)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-rose-600 hover:text-rose-600 dark:hover:border-rose-500 dark:hover:text-rose-400 transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </GlassCard>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">{editMode ? 'Edit Transport Line' : 'Create Transport Line'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Route Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RT-05"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('routeCode')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Vehicle Registration Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KA-51-MD-9821"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('vehicleNumber')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Driver Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Ramesh Kumar"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('driverName')}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Driver Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('driverContact')}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Stops (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Stop A, Stop B, College Campus"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('stopsInput')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Semester Fare (INR)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="5000"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('farePerSemester')}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md"
                >
                  {editMode ? 'Save Changes' : 'Create Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transport;
