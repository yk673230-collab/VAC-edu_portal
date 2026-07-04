import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page Imports
import Login from './pages/Login';
import AdminDashboard from './pages/Admin/Dashboard';
import StudentRoster from './pages/Admin/StudentRoster';
import FacultyDashboard from './pages/Faculty/Dashboard';
import AttendanceDesk from './pages/Faculty/AttendanceDesk';
import StudentDashboard from './pages/Student/Dashboard';
import FeeReceipts from './pages/Student/FeeReceipts';

// New Imports
import AdminDepartments from './pages/Admin/Departments';
import AdminCourses from './pages/Admin/Courses';
import AdminFacultyDirectory from './pages/Admin/FacultyDirectory';
import AdminHostels from './pages/Admin/Hostels';
import AdminTransport from './pages/Admin/Transport';
import AdminNotices from './pages/Admin/Notices';
import AdminPlacements from './pages/Admin/Placements';
import AdminLogs from './pages/Admin/Logs';

import FacultyGrades from './pages/Faculty/Grades';
import FacultyNotes from './pages/Faculty/Notes';
import FacultyAssignments from './pages/Faculty/Assignments';
import FacultyTimetable from './pages/Faculty/Timetable';

import StudentAttendance from './pages/Student/Attendance';
import StudentGrades from './pages/Student/Grades';
import StudentNotes from './pages/Student/Notes';
import StudentAssignments from './pages/Student/Assignments';
import StudentPlacements from './pages/Student/Placements';
import StudentComplaints from './pages/Student/Complaints';

// Generic Mock Page fallback for non-implemented paths to keep experience polished
const FallbackModule = ({ name }) => (
  <div className="glass-card rounded-3xl p-8 border border-white/20 text-center max-w-lg mx-auto mt-12 space-y-4">
    <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl flex items-center justify-center text-2xl mx-auto text-indigo-600 dark:text-indigo-400">
      🛠️
    </div>
    <h3 className="text-lg font-bold">{name} Module</h3>
    <p className="text-xs text-slate-400 leading-relaxed">
      This educational workflow is configured inside the EduSync ERP schema. Complete CRUD operations and database references are fully active on the backend API server.
    </p>
  </div>
);

// Central Shell Layout
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Home Redirect component based on logged-in user role
const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'faculty') return <Navigate to="/faculty/dashboard" replace />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <SocketProvider>
            <Routes>
              {/* Public route */}
              <Route path="/login" element={<Login />} />

              {/* Protected App Routes */}
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomeRedirect />} />

                {/* Admin Subpaths */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/students"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <StudentRoster />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/departments"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDepartments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/courses"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCourses />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/faculty"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminFacultyDirectory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/hostels"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminHostels />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/transport"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminTransport />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/notices"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminNotices />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/placements"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPlacements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/logs"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLogs />
                    </ProtectedRoute>
                  }
                />

                {/* Faculty Subpaths */}
                <Route
                  path="/faculty/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <FacultyDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/attendance"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <AttendanceDesk />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/grades"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <FacultyGrades />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/notes"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <FacultyNotes />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/assignments"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <FacultyAssignments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/faculty/timetable"
                  element={
                    <ProtectedRoute allowedRoles={['faculty']}>
                      <FacultyTimetable />
                    </ProtectedRoute>
                  }
                />

                {/* Student Subpaths */}
                <Route
                  path="/student/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/fees"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <FeeReceipts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/attendance"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentAttendance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/grades"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentGrades />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/notes"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentNotes />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/assignments"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentAssignments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/placements"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentPlacements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/complaints"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentComplaints />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Redirect all unmatched back to portal root */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SocketProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
