import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiX, FiLayers, FiBookOpen } from 'react-icons/fi';
import { GlassCard, SkeletonTable, SectionHeader } from '../../components/Reusable';

const Courses = () => {
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' or 'subjects'
  
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  const [isSubjectOpen, setIsSubjectOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const courseForm = useForm();
  const subjectForm = useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const [resC, resS, resD, resF] = await Promise.all([
        axios.get('/api/admin/courses'),
        axios.get('/api/admin/subjects'),
        axios.get('/api/admin/departments'),
        axios.get('/api/admin/faculty')
      ]);

      if (resC.data.success) setCourses(resC.data.courses);
      if (resS.data.success) setSubjects(resS.data.subjects);
      if (resD.data.success) setDepartments(resD.data.departments);
      if (resF.data.success) setFaculty(resF.data.faculty);
    } catch (error) {
      console.error('Failed to load curriculum details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Course Actions
  const openCreateCourse = () => {
    setEditMode(false);
    setEditingId(null);
    courseForm.reset({ name: '', code: '', department: '', durationYears: 4 });
    setIsCourseOpen(true);
  };

  const openEditCourse = (course) => {
    setEditMode(true);
    setEditingId(course._id);
    courseForm.reset({
      name: course.name,
      code: course.code,
      department: course.department?._id || '',
      durationYears: course.durationYears
    });
    setIsCourseOpen(true);
  };

  const onCourseSubmit = async (data) => {
    try {
      if (editMode) {
        const res = await axios.put(`/api/admin/courses/${editingId}`, data);
        if (res.data.success) {
          setIsCourseOpen(false);
          loadData();
        }
      } else {
        const res = await axios.post('/api/admin/courses', data);
        if (res.data.success) {
          setIsCourseOpen(false);
          loadData();
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save course.');
    }
  };

  const deleteCourse = async (id) => {
    if (window.confirm('Delete this course? All linked curriculum details will require re-mapping.')) {
      try {
        const res = await axios.delete(`/api/admin/courses/${id}`);
        if (res.data.success) loadData();
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  // Subject Actions
  const openCreateSubject = () => {
    setEditMode(false);
    setEditingId(null);
    subjectForm.reset({ name: '', code: '', course: '', faculty: '', semester: 1 });
    setIsSubjectOpen(true);
  };

  const openEditSubject = (sub) => {
    setEditMode(true);
    setEditingId(sub._id);
    subjectForm.reset({
      name: sub.name,
      code: sub.code,
      course: sub.course?._id || '',
      faculty: sub.faculty?._id || '',
      semester: sub.semester
    });
    setIsSubjectOpen(true);
  };

  const onSubjectSubmit = async (data) => {
    try {
      if (editMode) {
        const res = await axios.put(`/api/admin/subjects/${editingId}`, data);
        if (res.data.success) {
          setIsSubjectOpen(false);
          loadData();
        }
      } else {
        const res = await axios.post('/api/admin/subjects', data);
        if (res.data.success) {
          setIsSubjectOpen(false);
          loadData();
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save subject.');
    }
  };

  const deleteSubject = async (id) => {
    if (window.confirm('Delete this subject?')) {
      try {
        const res = await axios.delete(`/api/admin/subjects/${id}`);
        if (res.data.success) loadData();
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  // Filter Lists
  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSubjects = subjects.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <SectionHeader title="Courses & Subjects Curriculum" subtitle="Manage degree programs and assign subject papers to faculty">
        <button
          onClick={activeTab === 'courses' ? openCreateCourse : openCreateSubject}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all"
        >
          <FiPlus /> {activeTab === 'courses' ? 'New Course' : 'New Subject'}
        </button>
      </SectionHeader>

      {/* Tabs Row */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        <button
          onClick={() => { setActiveTab('courses'); setSearchQuery(''); }}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'courses'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <FiLayers className="w-4 h-4" /> Degree Courses ({courses.length})
        </button>
        <button
          onClick={() => { setActiveTab('subjects'); setSearchQuery(''); }}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'subjects'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <FiBookOpen className="w-4 h-4" /> Curriculum Subjects ({subjects.length})
        </button>
      </div>

      <GlassCard className="py-4 px-6">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={activeTab === 'courses' ? "Search courses..." : "Search subjects..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
          />
        </div>
      </GlassCard>

      {/* Tables Roster */}
      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><SkeletonTable cols={4} rows={4} /></div>
          ) : activeTab === 'courses' ? (
            /* Courses List */
            filteredCourses.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No courses listed yet.</div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                    <th className="px-6 py-4">Course Code</th>
                    <th className="px-6 py-4">Course Program</th>
                    <th className="px-6 py-4">Department Division</th>
                    <th className="px-6 py-4">Duration</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                  {filteredCourses.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">{c.code}</td>
                      <td className="px-6 py-4 font-semibold">{c.name}</td>
                      <td className="px-6 py-4">{c.department?.name || 'N/A'}</td>
                      <td className="px-6 py-4">{c.durationYears} Years</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditCourse(c)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:border-indigo-600 hover:text-indigo-600 dark:text-slate-400 transition-colors"
                          >
                            <FiEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteCourse(c._id)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:border-rose-600 hover:text-rose-600 dark:text-slate-400 transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : (
            /* Subjects List */
            filteredSubjects.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No subjects listed yet.</div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/25 border-b border-slate-150 dark:border-slate-800/40 text-slate-500 font-medium">
                    <th className="px-6 py-4">Subject Code</th>
                    <th className="px-6 py-4">Subject Title</th>
                    <th className="px-6 py-4">Course Program</th>
                    <th className="px-6 py-4">Semester</th>
                    <th className="px-6 py-4">Faculty Incharge</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
                  {filteredSubjects.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-purple-600 dark:text-purple-400">{s.code}</td>
                      <td className="px-6 py-4 font-semibold">{s.name}</td>
                      <td className="px-6 py-4 font-medium">{s.course?.name || 'N/A'}</td>
                      <td className="px-6 py-4">Sem {s.semester}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {s.faculty?.name || 'Unassigned'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditSubject(s)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:border-indigo-600 hover:text-indigo-600 dark:text-slate-400 transition-colors"
                          >
                            <FiEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteSubject(s._id)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:border-rose-600 hover:text-rose-600 dark:text-slate-400 transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </GlassCard>

      {/* Course Modal */}
      {isCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">{editMode ? 'Edit Course Program' : 'Create Course Program'}</h3>
              <button onClick={() => setIsCourseOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={courseForm.handleSubmit(onCourseSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BTECH-CSE"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...courseForm.register('code')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. B.Tech in Computer Science"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...courseForm.register('name')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Department</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...courseForm.register('department')}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Duration (Years)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="5"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...courseForm.register('durationYears')}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setIsCourseOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20"
                >
                  {editMode ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subject Modal */}
      {isSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-lg border border-white/20 shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-lg font-bold">{editMode ? 'Edit Subject Paper' : 'Create Subject Paper'}</h3>
              <button onClick={() => setIsSubjectOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={subjectForm.handleSubmit(onSubjectSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Subject Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CSE-301"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...subjectForm.register('code')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Data Structures & Algorithms"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...subjectForm.register('name')}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Linked Course Program</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...subjectForm.register('course')}
                >
                  <option value="">Select Course</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Assigned Faculty</label>
                <select
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none"
                  {...subjectForm.register('faculty')}
                >
                  <option value="">Select Faculty</option>
                  {faculty.map(f => <option key={f.user?._id} value={f.user?._id}>{f.user?.name} ({f.employeeId})</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Semester</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="10"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  {...subjectForm.register('semester')}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setIsSubjectOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20"
                >
                  {editMode ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
