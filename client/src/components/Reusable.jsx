import React from 'react';
import { motion } from 'framer-motion';

// Glass Container wrapper
export const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`glass-card rounded-2xl p-6 transition-all duration-300 hover:shadow-lg dark:hover:shadow-indigo-950/20 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

// KPI card with animations and gradients
export const KpiCard = ({ title, value, icon: Icon, description, trend, trendType = 'up', color = 'indigo' }) => {
  const colorMap = {
    indigo: 'from-indigo-500/10 to-purple-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200/20',
    rose: 'from-rose-500/10 to-orange-500/10 text-rose-600 dark:text-rose-400 border-rose-200/20',
    emerald: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/20',
    amber: 'from-amber-500/10 to-yellow-500/10 text-amber-600 dark:text-amber-400 border-amber-200/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-2xl p-6 relative overflow-hidden border border-slate-200/30 dark:border-slate-800/20"
    >
      {/* Decorative radial glows */}
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br opacity-20 blur-xl ${colorMap[color].split(' ')[0]}`}></div>
      
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
          <h3 className="text-2xl font-bold mt-1 tracking-tight">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center border shadow-inner ${colorMap[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {description && (
        <div className="flex items-center space-x-2 mt-4 text-xs">
          {trend && (
            <span className={`font-semibold ${trendType === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {trend}
            </span>
          )}
          <span className="text-slate-400">{description}</span>
        </div>
      )}
    </motion.div>
  );
};

// Table loader placeholder
export const SkeletonTable = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex space-x-4">
          {[...Array(cols)].map((_, j) => (
            <div key={j} className="h-6 bg-slate-100 dark:bg-slate-800/60 rounded-md flex-1"></div>
          ))}
        </div>
      ))}
    </div>
  );
};

// Grid card loader placeholders
export const SkeletonCard = () => {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse border border-slate-200/30">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
          <div className="h-6 bg-slate-300 dark:bg-slate-700 rounded w-24"></div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
      </div>
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-2/3 mt-4"></div>
    </div>
  );
};

// Section Header with custom buttons
export const SectionHeader = ({ title, subtitle, children }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 self-start sm:self-auto">
        {children}
      </div>
    </div>
  );
};
