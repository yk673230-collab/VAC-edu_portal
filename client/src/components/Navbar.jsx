import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import { FiMenu, FiBell, FiSun, FiMoon, FiUser } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';

const Navbar = ({ toggleSidebar }) => {
  const { user, profile } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const socket = useSocket();
  const location = useLocation();

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to EduSync!', body: 'Your account is active.', unread: true }
  ]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Dynamic Page Title mapping
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Dashboard Analytics';
    if (path.includes('departments')) return 'Department Directory';
    if (path.includes('courses')) return 'Courses & Subjects';
    if (path.includes('faculty')) return 'Faculty Directory';
    if (path.includes('students')) return 'Student Roster';
    if (path.includes('hostels')) return 'Hostel Registry';
    if (path.includes('transport')) return 'Transport Services';
    if (path.includes('notices')) return 'Notices & Bulletin';
    if (path.includes('placements')) return 'Placement Cell';
    if (path.includes('logs')) return 'System Security Logs';
    if (path.includes('attendance')) return 'Attendance Desk';
    if (path.includes('grades')) return 'Academic Performance';
    if (path.includes('notes')) return 'Study Materials';
    if (path.includes('assignments')) return 'Course Assignments';
    if (path.includes('fees')) return 'Financial Records';
    if (path.includes('complaints')) return 'Support & Complaints';
    return 'EduSync Portal';
  };

  useEffect(() => {
    if (socket) {
      const handleNewNotice = (notice) => {
        setNotifications((prev) => [
          {
            id: Date.now(),
            title: 'New Notice Board Post',
            body: notice.title,
            unread: true
          },
          ...prev
        ]);
      };

      const handleNewAssignment = (assignment) => {
        setNotifications((prev) => [
          {
            id: Date.now(),
            title: 'Assignment Uploaded',
            body: assignment.title,
            unread: true
          },
          ...prev
        ]);
      };

      socket.on('new_notice', handleNewNotice);
      socket.on('new_assignment', handleNewAssignment);

      return () => {
        socket.off('new_notice', handleNewNotice);
        socket.off('new_assignment', handleNewAssignment);
      };
    }
  }, [socket]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-30 h-16 w-full border-b border-slate-200/50 dark:border-slate-800/30 bg-white/70 dark:bg-slate-950/60 backdrop-blur-md flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        {/* Toggle button */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
        >
          <FiMenu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 hidden sm:block">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Dark Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Dark Mode"
        >
          {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              if (!showNotifDropdown && unreadCount > 0) markAllRead();
            }}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
          >
            <FiBell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200/50 dark:border-slate-800/30 bg-white dark:bg-slate-900 shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <span className="font-semibold text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 cursor-pointer" onClick={markAllRead}>
                    Mark all read
                  </span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No new notices.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 ${notif.unread ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''}`}>
                      <h5 className="font-medium text-xs text-slate-800 dark:text-slate-200">{notif.title}</h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{notif.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown indicator */}
        <div className="flex items-center space-x-2 border-l border-slate-200/50 dark:border-slate-800/30 pl-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold flex items-center justify-center text-sm shadow-sm">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold">{user?.name}</p>
            <p className="text-[10px] text-slate-400 capitalize">{profile?.rollNumber || profile?.employeeId || user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
