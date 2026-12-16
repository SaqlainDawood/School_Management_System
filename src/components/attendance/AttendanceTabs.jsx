import React from 'react';

const AttendanceTabs = ({ tabs, value, onChange }) => (
  <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800 overflow-x-auto" role="tablist">
    {tabs.map((t) => {
      const active = t.key === value;
      return (
        <button
          key={t.key} type="button" role="tab" aria-selected={active} onClick={() => onChange(t.key)}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
            ${active ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
        >
          {t.icon && <t.icon />} {t.label}
        </button>
      );
    })}
  </div>
);

export default AttendanceTabs;
