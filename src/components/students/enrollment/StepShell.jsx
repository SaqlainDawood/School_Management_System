import React from 'react';

/** Section block used inside each step (consistent with existing StudentForm look). */
export const FormSection = ({ icon: Icon, title, children }) => (
  <div className="rounded-xl p-4 sm:p-5 bg-slate-50 dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-800">
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
      {Icon && <Icon className="text-indigo-600 dark:text-indigo-400 text-sm" />}
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">{title}</h3>
    </div>
    {children}
  </div>
);

export const StepHeader = ({ index, total, icon: Icon, title, description }) => (
  <div className="flex items-start gap-4 mb-6">
    <div className="flex-shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
      <Icon className="text-xl" />
    </div>
    <div className="min-w-0">
      <p className="text-[11px] font-bold tracking-widest uppercase text-indigo-600 dark:text-indigo-400">
        Step {index + 1} of {total}
      </p>
      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
    </div>
  </div>
);
