import React from 'react';

export const STATUS_META = {
  present: { label: 'Present', cls: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60' },
  absent: { label: 'Absent', cls: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/60' },
  late: { label: 'Late', cls: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60' },
  excused: { label: 'Excused', cls: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-900/60' },
  holiday: { label: 'Holiday', cls: 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-900/60' },
  not_marked: { label: 'Not Marked', cls: 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-dashed border-slate-300 dark:border-slate-600' },
};

/** A null / undefined status is "Not Marked" - never "Absent". */
export const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status || 'not_marked'] || STATUS_META.not_marked;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${meta.cls}`}>
      {meta.label}
    </span>
  );
};

const LEVEL = {
  high: { bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300' },
  medium: { bar: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' },
  low: { bar: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
  none: { bar: 'bg-slate-300 dark:bg-slate-600', text: 'text-slate-500 dark:text-slate-400' },
};

export const levelOf = (pct) => (pct === null || pct === undefined ? 'none' : pct >= 85 ? 'high' : pct >= 75 ? 'medium' : 'low');

/** Progress bar. `percentage === null` means no lectures recorded yet. */
export const AttendanceBar = ({ percentage, className = '' }) => {
  const level = LEVEL[levelOf(percentage)];
  const value = percentage ?? 0;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}
        aria-label={percentage === null || percentage === undefined ? 'No attendance recorded' : `Attendance ${percentage}%`}
      >
        <div className={`h-full rounded-full transition-all ${level.bar}`} style={{ width: `${value}%` }} />
      </div>
      <span className={`w-11 text-right text-xs font-bold ${level.text}`}>
        {percentage === null || percentage === undefined ? '—' : `${percentage}%`}
      </span>
    </div>
  );
};

export const Legend = () => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 85% and above</span>
    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 75% – 84%</span>
    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> below 75%</span>
    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" /> no lectures recorded</span>
  </div>
);

export const FormulaNote = ({ text }) => (
  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
    <span className="font-semibold">How it is calculated: </span>
    {text || 'Percentage = (Present + Late) ÷ (Present + Late + Absent). Excused lectures are listed but do not affect the percentage. Lectures where attendance was not marked are never counted as absent.'}
  </p>
);

export const SemesterPills = ({ semesters, value, onChange, loading }) => {
  if (loading) return <div className="h-9 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" aria-busy="true" />;
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Academic year">
      {semesters.map((s) => {
        const key = `${s.academicYear}|${s.semester}`;
        const active = key === value;
        return (
          <button
            key={key} type="button" role="tab" aria-selected={active} onClick={() => onChange(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
              ${active ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'}`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
};
