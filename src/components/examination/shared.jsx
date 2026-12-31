import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import ErrorState from '../common/ErrorState';
import { Skeleton } from '../attendance/fields';

export const base = '/api/examinations';
export const errorText = (e) => e.response?.data?.message || 'Something went wrong. Please try again.';

/** Run a write, show the server's message, report success. */
export const send = async (request) => {
  try {
    const res = await request;
    if (res.data.message) toast.success(res.data.message);
    return res.data;
  } catch (e) {
    toast.error(errorText(e));
    return null;
  }
};

export const useLoad = (url) => {
  const [state, setState] = useState({ url: '', data: null, error: '' });
  const reload = useCallback(async () => {
    try {
      const res = await api.get(url);
      setState({ url, data: res.data, error: '' });
    } catch (e) {
      setState({ url, data: null, error: errorText(e) });
    }
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  const current = state.url === url;
  return { data: current ? state.data : null, error: current ? state.error : '', reload };
};

export const Loaded = ({ state, children }) => {
  if (state.error) return <ErrorState title="Unable to load" message={state.error} onRetry={state.reload} />;
  return state.data ? children(state.data) : <Skeleton />;
};

const TONES = {
  green: ['published', 'verified', 'approved', 'pass', 'ongoing'],
  amber: ['submitted', 'returned', 'revision_required', 'upcoming', 'incomplete', 'absent'],
  red: ['rejected', 'fail'],
};
const CLS = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  red: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
  grey: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};
export const Pill = ({ value }) => {
  const tone = Object.keys(TONES).find((k) => TONES[k].includes(value)) || 'grey';
  const label = value === 'none' ? 'Not submitted' : String(value).replace('_', ' ');
  return <span className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-semibold capitalize whitespace-nowrap ${CLS[tone]}`}>{label}</span>;
};

export const Table = ({ head, children }) => (
  <div className="card p-0 overflow-x-auto">
    <table className="min-w-full text-sm text-slate-700 dark:text-slate-300">
      <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
        <tr>{head.map((h, i) => <th key={i} className="px-3 py-2.5 text-left whitespace-nowrap">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
    </table>
  </div>
);
export const td = 'px-3 py-2.5 align-middle';
export const Empty = ({ children }) => <div className="card p-10 text-center text-sm text-slate-500">{children}</div>;
export const cohort = (p) => `${p.className}${p.section ? ` ${p.section}` : ''}`;
export const minutes = (p) => {
  if (!p.startTime || !p.endTime) return '';
  const [a, b] = [p.startTime, p.endTime].map((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)));
  return b > a ? `${b - a} min` : '';
};
export const day = (d) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—');
export const weekday = (d) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' }) : '');

/** Only the marked area is printed; "Save as PDF" in the print dialog produces the file. */
export const PrintArea = ({ children }) => (
  <div id="print-area">
    <style>{`@media print {
      body * { visibility: hidden; }
      #print-area, #print-area * { visibility: visible; color: #000 !important; background: transparent !important; box-shadow: none !important; }
      #print-area { position: absolute; left: 0; top: 0; width: 100%; }
    }`}</style>
    {children}
  </div>
);
