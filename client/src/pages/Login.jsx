import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsLoading(true);
    const result = await login(data.email, data.password);
    setIsLoading(false);

    if (result.success) {
      // Re-fetch profile roles from state
      const token = localStorage.getItem('token');
      // Decode or check user roles to route accordingly
      // Let's redirect dynamically:
      // Wait, we can fetch current user role after login
      // Let's do a hard fetch or look at current state:
      const user = JSON.parse(atob(token.split('.')[1])); // Simple JWT payload parse
      
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'faculty') navigate('/faculty/dashboard');
      else if (user.role === 'student') navigate('/student/dashboard');
      else navigate('/');
    } else {
      setErrorMsg(result.message);
    }
  };

  // Helper to load credentials automatically
  const loadDemoUser = (role) => {
    setErrorMsg('');
    if (role === 'admin') {
      setValue('email', 'admin@edusync.com');
      setValue('password', 'Admin@123');
    } else if (role === 'faculty') {
      setValue('email', 'faculty1@edusync.com');
      setValue('password', 'Faculty@123');
    } else if (role === 'student') {
      setValue('email', 'student1@edusync.com');
      setValue('password', 'Student@123');
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-6 overflow-hidden transition-colors duration-300">
      
      {/* Decorative Glow Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/20 blur-3xl animate-pulse"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-card rounded-3xl p-8 border border-white/20 dark:border-slate-800/30 shadow-2xl backdrop-blur-xl">
          
          {/* Logo Title */}
          <div className="text-center mb-8">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-indigo-600 text-white items-center justify-center font-bold text-3xl shadow-lg shadow-indigo-600/30 mb-3">
              E
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
              EduSync ERP
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Sign in to access your portal desk
            </p>
          </div>

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center gap-3 text-sm"
            >
              <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@college.com"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all dark:text-white"
                  {...register('email', { required: 'Email address is required' })}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                  <FiAlertCircle /> {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Password Key
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all dark:text-white"
                  {...register('password', { required: 'Password is required' })}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                  <FiAlertCircle /> {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-indigo-600/30 active:scale-[0.98] transition-all disabled:opacity-55 disabled:pointer-events-none mt-2"
            >
              {isLoading ? 'Signing In...' : 'Access Portal'}
            </button>
          </form>

          {/* Quick Demo Pre-load Credentials */}
          <div className="mt-8 border-t border-slate-200/50 dark:border-slate-800/30 pt-6">
            <span className="block text-center text-xs text-slate-400 font-medium mb-3">
              Reviewer Demo Logins
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loadDemoUser('admin')}
                className="py-2 px-1 text-[11px] font-semibold border border-indigo-200/40 hover:border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-900/50 dark:hover:border-indigo-500 rounded-lg hover:bg-indigo-50/20 transition-all"
              >
                Admin (Demo)
              </button>
              <button
                type="button"
                onClick={() => loadDemoUser('faculty')}
                className="py-2 px-1 text-[11px] font-semibold border border-purple-200/40 hover:border-purple-600 text-purple-600 dark:text-purple-400 dark:border-purple-900/50 dark:hover:border-purple-500 rounded-lg hover:bg-purple-50/20 transition-all"
              >
                Faculty (Demo)
              </button>
              <button
                type="button"
                onClick={() => loadDemoUser('student')}
                className="py-2 px-1 text-[11px] font-semibold border border-emerald-200/40 hover:border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-900/50 dark:hover:border-emerald-500 rounded-lg hover:bg-emerald-50/20 transition-all"
              >
                Student (Demo)
              </button>
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default Login;
