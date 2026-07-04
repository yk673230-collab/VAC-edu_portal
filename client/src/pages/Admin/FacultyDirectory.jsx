import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiX } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const FacultyDirectory = () => {
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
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
      const [resF, resD] = await Promise.all([
        axios.get('/api/admin/faculty'),
        axios.get('/api/admin/departments')
      ]);

      if (resF.data.success) setFaculty(resF.data.faculty);
      if (resD.data.success) setDepartments(resD.data.departments);
    } catch (error) {
      console.error('Failed to load faculty roster data:', error);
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
    reset({
      name: '',
      email: '',
      password: 'faculty123',
      employeeId: '',
      department: '',
      designation: '',
      specialization: ''
    });
    setIsOpen(true);
  };

  const openEditModal = (fac) => {
    setEditMode(true);
    setEditingId(fac._id);
    reset({
      name: fac.user?.name || '',
      email: fac.user?.email || '',
      employeeId: fac.employeeId,
      department: fac.department?._id || '',
      designation: fac.designation,
      specialization: fac.specialization || ''
    });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editMode) {
        const res = await axios.put(`/api/admin/faculty/${editingId}`, data);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      } else {
        const res = await axios.post('/api/admin/faculty', data);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit faculty member.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this faculty account and details?')) {
      try {
        const res = await axios.delete(`/api/admin/faculty/${id}`);
        if (res.data.success) {
          loadData();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  const filtered = faculty.filter(f =>
    (f.user?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.user?.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.employeeId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Faculty Directory" subtitle="Manage academic staff details and portal access">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> Add Faculty
        </button>
      </SectionHeader>

      <GlassCard className="py-4 px-6">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, ID or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={5} rows={5} /></div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No faculty members found.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                  <th className="px-6 py-4">Faculty Member</th>
                  <th className="px-6 py-4">Employee ID</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Designation & Specialization</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                {filtered.map((fac) => (
                  <tr key={fac._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-950 flex items-center justify-center font-bold text-purple-600 dark:text-purple-400">
                          {fac.user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{fac.user?.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{fac.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-xs text-slate-700 dark:text-slate-300">{fac.employeeId}</td>
                    <td className="px-6 py-4 font-medium">{fac.department?.name || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{fac.designation}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{fac.specialization || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(fac)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-600 hover:text-indigo-600 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-colors"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(fac._id)}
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
          <div className="glass-card rounded-3xl w-full max-w-xl border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">{editMode ? 'Edit Faculty Details' : 'Register New Faculty'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Dr. John Smith"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('name')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="jsmith@college.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('email')}
                />
              </div>

              {!editMode && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Portal Password</label>
                  <input
                    type="password"
                    placeholder="faculty123"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('password')}
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Employee ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EMP-1010"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('employeeId')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Department</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...register('department')}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Designation</label>
                <input
                  type="text"
                  required
                  placeholder="Associate Professor"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('designation')}
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase">Academic Specialization</label>
                <input
                  type="text"
                  placeholder="e.g. Artificial Intelligence, Cryptography"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('specialization')}
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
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
                  {editMode ? 'Save Changes' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDirectory;
