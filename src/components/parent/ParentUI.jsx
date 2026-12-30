import React from 'react';
import { FiInbox, FiUsers, FiCheckCircle, FiAward, FiDollarSign, FiClock, FiAlertCircle, FiActivity } from 'react-icons/fi';

export const card = 'rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-[#162033] p-5 shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_24px_-12px_rgba(15,23,42,.12)]';

export const Hero = ({ title, subtitle }) => (
  <header className="rounded-3xl bg-gradient-to-br from-primary-600 to-indigo-800 text-white p-6 sm:p-8 shadow-lg">
    <p className="text-sm text-indigo-100">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <h1 className="text-2xl sm:text-3xl font-bold mt-1 tracking-tight">{title}</h1>
    {subtitle && <p className="text-indigo-100 mt-2 text-sm">{subtitle}</p>}
  </header>
);

const LOOKS = [
  [/child/i, FiUsers, 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15'],
  [/attendance|present/i, FiCheckCircle, 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15'],
  [/academic|overall/i, FiAward, 'bg-violet-50 text-violet-600 dark:bg-violet-500/15'],
  [/overdue|absent/i, FiAlertCircle, 'bg-rose-50 text-rose-600 dark:bg-rose-500/15'],
  [/outstanding|late/i, FiClock, 'bg-amber-50 text-amber-600 dark:bg-amber-500/15'],
  [/total|paid/i, FiDollarSign, 'bg-sky-50 text-sky-600 dark:bg-sky-500/15'],
];

export const Stat = ({ label, value }) => {
  const [, Icon, tone] = LOOKS.find(([rx]) => rx.test(label)) || [null, FiActivity, 'bg-slate-100 text-slate-600 dark:bg-slate-800'];
  return (
    <div className={`${card} flex items-start justify-between gap-3 transition motion-safe:hover:-translate-y-0.5 hover:shadow-lg`}>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-xl sm:text-2xl font-bold mt-2 text-slate-900 dark:text-white break-words">{value}</p>
      </div>
      <span className={`hidden sm:grid place-items-center w-11 h-11 rounded-xl shrink-0 ${tone}`}><Icon size={20} /></span>
    </div>
  );
};

export const Progress = ({ label, percent }) => (
  <div className={card}>
    <div className="flex justify-between text-sm font-semibold mb-3"><span>{label}</span><span>{percent.toFixed(1)}%</span></div>
    <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-primary-600 to-indigo-500 transition-all duration-700" style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  </div>
);

export const Empty = ({ title, description }) => (
  <div className={`${card} text-center py-12 border-dashed`}>
    <span className="mx-auto grid place-items-center w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 ring-8 ring-indigo-50/50 dark:ring-indigo-500/5"><FiInbox size={28} /></span>
    <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">{description}</p>
  </div>
);
