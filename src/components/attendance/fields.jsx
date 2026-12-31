import React, { useId } from 'react';

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:opacity-60';

/** Label tied to its control by id, so screen readers announce just the label. */
export const Field = ({ label, children, className = '' }) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
      {React.cloneElement(children, { id })}
    </div>
  );
};

export const Stat = ({ label, value, tone = 'text-slate-900 dark:text-slate-100' }) => (
  <div className="card p-4">
    <p className={`text-2xl font-bold ${tone}`}>{value}</p>
    <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);

export const Skeleton = () => (
  <div className="card p-6 space-y-2" aria-busy="true">
    {[0, 1, 2, 3].map((i) => <div key={i} className="h-12 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />)}
  </div>
);
