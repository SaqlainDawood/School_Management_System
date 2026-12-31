import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiBarChart2 } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import Button from '../forms/Button';
import { formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import AssignmentPicker from './AssignmentPicker';
import { Field, inputClass, Stat, Skeleton } from './fields';
import { AttendanceBar, FormulaNote, Legend } from './attendanceUi';

const Table = ({ title, head, children }) => (
  <div className="card p-0 overflow-hidden">
    <h3 className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm text-slate-700 dark:text-slate-300">
        <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
          <tr>{head.map((h) => <th key={h} className="px-4 py-2.5 text-left whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
      </table>
    </div>
  </div>
);
const cell = 'px-4 py-2.5 whitespace-nowrap';

/** Totals, per-student figures and session history for one class + subject. */
const ClassOverview = ({ assignments, refreshKey = 0, teacherFilter = false, onOpen }) => {
  const [key, setKey] = useState('');
  const [filters, setFilters] = useState({ academicYear: '', from: '', to: '', page: 1 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  const selected = assignments.find((a) => a.key === key) || null;

  const change = (next) => { setKey(next); setData(null); setFilters({ academicYear: '', from: '', to: '', page: 1 }); };
  const set = (name, value) => setFilters((f) => ({ ...f, page: 1, [name]: value }));

  const load = useCallback(async () => {
    const current = ++request.current;
    setError('');
    if (!selected) { setData(null); setLoading(false); return; }
    setLoading(true);
    try {
      const params = { classId: selected.classId, subjectId: selected.subjectId };
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await api.get('/api/attendance/class-summary', { params });
      if (current === request.current) setData(res.data);
    } catch (err) {
      if (current === request.current) { setData(null); setError(err.response?.data?.message || 'Could not load the overview'); }
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [selected, filters]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const t = data?.totals;
  return (
    <div className="space-y-5">
      <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <AssignmentPicker assignments={assignments} value={key} onChange={change} teacherFilter={teacherFilter} />
        <Field label="Academic year">
          <select className={inputClass} disabled={!data} value={filters.academicYear || data?.academicYear || ''} onChange={(e) => set('academicYear', e.target.value)}>
            {(data?.academicYears || []).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
        <Field label="From date"><input type="date" className={inputClass} value={filters.from} onChange={(e) => set('from', e.target.value)} /></Field>
        <Field label="To date"><input type="date" className={inputClass} value={filters.to} onChange={(e) => set('to', e.target.value)} /></Field>
      </div>

      {!selected ? (
        <EmptyState icon={FiBarChart2} title="Select a class and subject" description="See totals for every student and every recorded session." />
      ) : error ? (
        <ErrorState title="Unable to load overview" message={error} onRetry={load} />
      ) : loading && !data ? (
        <Skeleton />
      ) : data ? (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300">Assigned teacher: <strong>{data.teacher}</strong></p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Stat label="Enrolled students" value={data.enrolled} />
            <Stat label="Recorded lectures" value={data.sessionPagination.total} />
            <Stat label="Average attendance" value={t.percentage === null ? 'No records' : `${t.percentage}%`} />
            <Stat label="Present" value={t.present} tone="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Absent" value={t.absent} tone="text-rose-600 dark:text-rose-400" />
            <Stat label="Late" value={t.late} tone="text-amber-600 dark:text-amber-400" />
            <Stat label="Excused" value={t.excused} tone="text-sky-600 dark:text-sky-400" />
          </div>

          <Table title="Students" head={['Roll', 'Student', 'Present', 'Absent', 'Late', 'Excused', 'Attendance']}>
            {data.students.map((s) => (
              <tr key={s._id}>
                <td className={cell}>{s.rollNumber}</td>
                <td className={cell}><p className="font-medium text-slate-900 dark:text-slate-100">{s.name}</p><p className="text-[11px] font-mono text-slate-500">{s.studentId}</p></td>
                <td className={cell}>{s.present}</td>
                <td className={cell}>{s.absent}</td>
                <td className={cell}>{s.late}</td>
                <td className={cell}>{s.excused}</td>
                <td className="px-4 py-2.5 min-w-[10rem]"><AttendanceBar percentage={s.percentage} /></td>
              </tr>
            ))}
          </Table>

          <Table title="Session history" head={['Date', 'Period', 'Time', 'Recorded by', 'Present', 'Absent', 'Late', 'Excused', 'Not Marked', ...(onOpen ? [''] : [])]}>
            {data.sessions.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-slate-500">No attendance records for these filters.</td></tr>}
            {data.sessions.map((s) => (
              <tr key={`${s.date}-${s.periodNumber}`}>
                <td className={cell}>{formatDate(s.date)}</td>
                <td className={cell}>{s.periodNumber ?? '—'}</td>
                <td className={cell}>{s.startTime ? `${s.startTime}–${s.endTime}` : '—'}</td>
                <td className={cell}>{s.recordedBy || '—'}</td>
                <td className={cell}>{s.present}</td>
                <td className={cell}>{s.absent}</td>
                <td className={cell}>{s.late}</td>
                <td className={cell}>{s.excused}</td>
                <td className={cell}>{s.notMarked}</td>
                {onOpen && (
                  <td className={cell}>
                    <Button size="sm" variant="secondary" onClick={() => onOpen({ key, date: s.date.slice(0, 10), periodNumber: s.periodNumber })}>Review</Button>
                  </td>
                )}
              </tr>
            ))}
          </Table>
          {data.sessionPagination.totalPages > 1 && (
            <div className="flex items-center justify-end gap-3 text-sm text-slate-600 dark:text-slate-300">
              <Button size="sm" variant="secondary" disabled={data.sessionPagination.page <= 1} onClick={() => set('page', data.sessionPagination.page - 1)}>Previous</Button>
              Page {data.sessionPagination.page} of {data.sessionPagination.totalPages}
              <Button size="sm" variant="secondary" disabled={data.sessionPagination.page >= data.sessionPagination.totalPages} onClick={() => set('page', data.sessionPagination.page + 1)}>Next</Button>
            </div>
          )}
          <Legend />
          <FormulaNote text={data.formula} />
        </>
      ) : null}
    </div>
  );
};

export default ClassOverview;
