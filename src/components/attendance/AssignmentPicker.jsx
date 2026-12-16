import React from 'react';

const AssignmentPicker = ({ assignments, value, onChange, disabled }) => (
  <div>
    <label htmlFor="att-assignment" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
      Class & Subject
    </label>
    <select
      id="att-assignment" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:opacity-60"
    >
      <option value="">Select class and subject</option>
      {assignments.map((a) => (
        <option key={a.key} value={a.key}>
          {a.className} — {a.subjectName}{a.subjectCode ? ` (${a.subjectCode})` : ''}
        </option>
      ))}
    </select>
  </div>
);

export default AssignmentPicker;
