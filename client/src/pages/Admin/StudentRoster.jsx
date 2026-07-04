import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiX, FiCheck } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const StudentRoster = () => {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  // Modal control
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const [resStd, resDept, resCourse, resHostel, resTrans] = await Promise.all([
        axios.get('/api/admin/students'),
        axios.get('/api/admin/departments'),
        axios.get('/api/admin/courses'),
        axios.get('/api/admin/hostels'),
        axios.get('/api/admin/transport')
      ]);

      if (resStd.data.success) setStudents(resStd.data.students);
      if (resDept.data.success) setDepartments(resDept.data.departments);
      if (resCourse.data.success) setCourses(resCourse.data.courses);
      if (resHostel.data.success) setHostels(resHostel.data.hostels);
      if (resTrans.data.success) setTransports(resTrans.data.transport);
    } catch (error) {
      console.error('Failed to load roster configuration data:', error);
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
      password: 'student123',
      rollNumber: '',
      enrollmentNumber: '',
      department: '',
      course: '',
      semester: 1,
      hostel: '',
      hostelRoom: '',
      transport: '',
      transportStop: '',
      libraryCard: ''
    });
    setIsOpen(true);
  };

  const openEditModal = (student) => {
    setEditMode(true);
    setEditingId(student._id);
    reset({
      name: student.user?.name || '',
      email: student.user?.email || '',
      rollNumber: student.rollNumber,
      enrollmentNumber: student.enrollmentNumber,
      department: student.department?._id || '',
      course: student.course?._id || '',
      semester: student.semester,
      hostel: student.hostel?._id || '',
      hostelRoom: student.hostelRoom || '',
      transport: student.transport?._id || '',
      transportStop: student.transportStop || '',
      libraryCard: student.libraryCard || ''
    });
    setIsOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editMode) {
        const res = await axios.put(`/api/admin/students/${editingId}`, data);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      } else {
        const res = await axios.post('/api/admin/students', data);
        if (res.data.success) {
          setIsOpen(false);
          loadData();
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit student record.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student account?')) {
      try {
        const res = await axios.delete(`/api/admin/students/${id}`);
        if (res.data.success) {
          loadData();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  // Search/Filter list logic
  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      (s.user?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.user?.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept = selectedDept ? String(s.department?._id) === String(selectedDept) : true;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <SectionHeader title="Student Profiles Directory" subtitle="Manage university rosters, hostel, and transport lines">
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all"
        >
          <FiPlus /> Enroll Student
        </button>
      </SectionHeader>

      {/* Filter and Search Bar */}
      <GlassCard className="py-4 px-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, roll, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
        <div className="w-full md:w-56">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full py-2 px-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* Roster Table */}
      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={6} rows={6} /></div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No students found matching your criteria.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                  <th className="px-6 py-4">Student Details</th>
                  <th className="px-6 py-4">Roll / Enrollment</th>
                  <th className="px-6 py-4">Course & Sem</th>
                  <th className="px-6 py-4">Hostel / Room</th>
                  <th className="px-6 py-4">Transport Route</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                {filteredStudents.map((std) => (
                  <tr key={std._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400">
                          {std.user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{std.user?.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{std.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <p className="font-bold">{std.rollNumber}</p>
                      <p className="text-slate-400 mt-0.5">{std.enrollmentNumber}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{std.course?.name || 'N/A'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Semester {std.semester}</p>
                    </td>
                    <td className="px-6 py-4">
                      {std.hostel ? (
                        <div>
                          <p className="font-medium">{std.hostel.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Room {std.hostelRoom}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">Unallocated</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {std.transport ? (
                        <div>
                          <p className="font-medium">Stop: {std.transportStop}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Route {std.transport.routeCode}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">Self Commute</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(std)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-600 hover:text-indigo-600 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-colors"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(std._id)}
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

      {/* Slide-in / Modal form */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">
                {editMode ? 'Edit Student Details' : 'Register New Student'}
              </h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('name')}
                />
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Institutional Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@college.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('email')}
                />
              </div>

              {/* Password (Visible on create only) */}
              {!editMode && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Security Password</label>
                  <input
                    type="password"
                    placeholder="student123"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    {...register('password')}
                  />
                </div>
              )}

              {/* Roll Number */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Roll Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS-2024-001"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('rollNumber')}
                />
              </div>

              {/* Enrollment Number */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Enrollment Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ENR-2024-001"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('enrollmentNumber')}
                />
              </div>

              {/* Department */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Department</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('department')}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => (
                    <option key={d._id} value={d._id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Course */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Course program</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('course')}
                >
                  <option value="">Select Course</option>
                  {courses.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Semester */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Active Semester</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('semester')}
                />
              </div>

              {/* Hostel */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Hostel Block</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('hostel')}
                >
                  <option value="">None</option>
                  {hostels.map(h => (
                    <option key={h._id} value={h._id}>{h.name}</option>
                  ))}
                </select>
              </div>

              {/* Hostel Room */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Room Number</label>
                <input
                  type="text"
                  placeholder="e.g. 104-B"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('hostelRoom')}
                />
              </div>

              {/* Transport Route */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Transport Route</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('transport')}
                >
                  <option value="">None</option>
                  {transports.map(t => (
                    <option key={t._id} value={t._id}>Route {t.routeCode}</option>
                  ))}
                </select>
              </div>

              {/* Transport Stop */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Pick-up Stop</label>
                <input
                  type="text"
                  placeholder="e.g. Electronic City"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('transportStop')}
                />
              </div>

              {/* Library Card */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase">Library Card Number</label>
                <input
                  type="text"
                  placeholder="e.g. LIB-2024-001"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...register('libraryCard')}
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all"
                >
                  {editMode ? 'Save Changes' : 'Confirm Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentRoster;
