import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid,
  FiBookOpen,
  FiUsers,
  FiFileText,
  FiCheckSquare,
  FiDollarSign,
  FiHome,
  FiTruck,
  FiBriefcase,
  FiBell,
  FiActivity,
  FiSettings,
  FiLogOut,
  FiAward,
  FiFolder,
  FiCalendar,
  FiMessageSquare
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  if (!user) return null;

  // Get navigation links based on user role
  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: FiGrid },
          { name: 'Departments', path: '/admin/departments', icon: FiFolder },
          { name: 'Courses & Subs', path: '/admin/courses', icon: FiBookOpen },
          { name: 'Faculty List', path: '/admin/faculty', icon: FiUsers },
          { name: 'Student Roster', path: '/admin/students', icon: FiUsers },
          { name: 'Hostel Block', path: '/admin/hostels', icon: FiHome },
          { name: 'Transport Route', path: '/admin/transport', icon: FiTruck },
          { name: 'Notice Board', path: '/admin/notices', icon: FiBell },
          { name: 'Placements', path: '/admin/placements', icon: FiBriefcase },
          { name: 'Audit Logs', path: '/admin/logs', icon: FiActivity }
        ];
      case 'faculty':
        return [
          { name: 'Dashboard', path: '/faculty/dashboard', icon: FiGrid },
          { name: 'Attendance Desk', path: '/faculty/attendance', icon: FiCheckSquare },
          { name: 'Gradebook', path: '/faculty/grades', icon: FiAward },
          { name: 'Notes Sharing', path: '/faculty/notes', icon: FiFolder },
          { name: 'Assignments', path: '/faculty/assignments', icon: FiFileText },
          { name: 'Timetable', path: '/faculty/timetable', icon: FiCalendar }
        ];
      case 'student':
        return [
          { name: 'Dashboard', path: '/student/dashboard', icon: FiGrid },
          { name: 'Attendance Sheet', path: '/student/attendance', icon: FiCheckSquare },
          { name: 'Grade Card', path: '/student/grades', icon: FiAward },
          { name: 'Course Notes', path: '/student/notes', icon: FiFolder },
          { name: 'Assignments', path: '/student/assignments', icon: FiFileText },
          { name: 'Fee Receipts', path: '/student/fees', icon: FiDollarSign },
          { name: 'Placements Board', path: '/student/placements', icon: FiBriefcase },
          { name: 'Complaints Box', path: '/student/complaints', icon: FiMessageSquare }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
        ></div>
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 border-r border-slate-200/50 dark:border-slate-800/30 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200/50 dark:border-slate-800/30">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-600/30">
              E
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
              EduSync ERP
            </span>
          </div>
          {/* Close button for mobile */}
          <button onClick={toggleSidebar} className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 my-4 rounded-xl glass-card">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200/30">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold truncate">{user.name}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role}</p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 dark:bg-indigo-600 dark:shadow-indigo-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/30">
          <button
            onClick={logout}
            className="flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/30 transition-all"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
