import React, { useState } from 'react';

const cls = 'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:opacity-60';
const label = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

const AssignmentPicker = ({ assignments, value, onChange, disabled }) => {
  const [classId, setClassId] = useState(value.split(':')[0] || '');
  const classes = [...new Map(assignments.map((a) => [a.classId, a.className]))];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <label className={label}>Class
        <select className={cls} value={classId} disabled={disabled} onChange={(e) => { setClassId(e.target.value); onChange(''); }}>
          <option value="">Select class</option>
          {classes.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className={label}>Subject
        <select className={cls} value={value} disabled={disabled || !classId} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select subject</option>
          {assignments.filter((a) => a.classId === classId).map((a) => <option key={a.key} value={a.key}>{a.subjectName}</option>)}
        </select>
      </label>
    </div>
  );
};

export default AssignmentPicker;
