import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiArrowLeft, FiInbox } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import Button from '../forms/Button';
import { formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import { Field, inputClass, Stat, Skeleton } from './fields';
import { FormulaNote, Legend, StatusBadge, levelOf } from './attendanceUi';

const PAGE_SIZE = 15;
const FILL = { high: 'bg-emerald-600', medium: 'bg-amber-600', low: 'bg-rose-600' };
const EDGE = { high: 'border-emerald-600', medium: 'border-amber-600', low: 'border-rose-600', none: 'border-slate-300 dark:border-slate-700' };
const pct = (v) => (v === null || v === undefined ? 'No records' : `${v}%`);

/** Full-width bar with the figure printed on it. */
const SubjectBar = ({ percentage }) => {
  const level = levelOf(percentage);
  return (
    <div
      className={`relative h-6 rounded-full border overflow-hidden bg-slate-50 dark:bg-slate-800 ${EDGE[level]}`}
      role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage ?? 0} aria-label={`Attendance ${pct(percentage)}`}
    >
      {percentage !== null && <div className={`h-full transition-all ${FILL[level]}`} style={{ width: `${percentage}%` }} />}
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-900 dark:text-white">
        <span className="px-2 rounded-full bg-white/85 dark:bg-slate-900/80">{pct(percentage)}</span>
      </span>
    </div>
  );
};

const Detail = ({ studentId, subjectId, academicYear, onBack }) => {
  const [filters, setFilters] = useState({ status: '', from: '', to: '', page: 1 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const request = useRef(0);
  const set = (name, value) => setFilters((f) => ({ ...f, page: 1, [name]: value }));

  const load = useCallback(async () => {
    const current = ++request.current;
    setError('');
    try {
      const params = { subjectId, limit: PAGE_SIZE };
      Object.entries({ studentId, academicYear, ...filters }).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await api.get('/api/attendance/details', { params });
      if (current === request.current) setData(res.data);
    } catch (err) {
      if (current === request.current) { setData(null); setError(err.response?.data?.message || 'Could not load the attendance history'); }
    }
  }, [studentId, subjectId, academicYear, filters]);

  useEffect(() => { load(); }, [load]);

  const s = data?.statistics;
  const p = data?.pagination;
  return (
    <div className="space-y-5">
      <Button variant="secondary" size="sm" icon={FiArrowLeft} onClick={onBack}>Back to Attendance</Button>
      {data && (
        <>
          <div className="card p-5 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{data.course.title || 'Subject attendance'}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {[data.course.code && `Code ${data.course.code}`, data.course.teacher && `Teacher: ${data.course.teacher}`, data.class?.name, data.class?.academicYear].filter(Boolean).join(', ')}
            </p>
            <SubjectBar percentage={s.percentage} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            <Stat label="Recorded lectures" value={s.lectures} />
            <Stat label="Present" value={s.present} tone="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Absent" value={s.absent} tone="text-rose-600 dark:text-rose-400" />
            <Stat label="Late" value={s.late} tone="text-amber-600 dark:text-amber-400" />
            <Stat label="Excused" value={s.excused} tone="text-sky-600 dark:text-sky-400" />
            <Stat label="Attendance" value={pct(s.percentage)} />
          </div>
        </>
      )}
      <div className="card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Status">
          <select className={inputClass} value={filters.status} onChange={(e) => set('status', e.target.value)}>
            <option value="">All statuses</option>
            {['present', 'absent', 'late', 'excused', 'holiday'].map((v) => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
          </select>
        </Field>
        <Field label="From date"><input type="date" className={inputClass} value={filters.from} onChange={(e) => set('from', e.target.value)} /></Field>
        <Field label="To date"><input type="date" className={inputClass} value={filters.to} onChange={(e) => set('to', e.target.value)} /></Field>
      </div>
      {error ? (
        <ErrorState title="Unable to load history" message={error} onRetry={load} />
      ) : !data ? (
        <Skeleton />
      ) : data.records.length === 0 ? (
        <div className="card p-10 text-center"><FiInbox className="mx-auto text-3xl text-slate-400" /><p className="mt-2 text-sm text-slate-500">No attendance records to show.</p></div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>{['Date', 'Subject', 'Lecture', 'Time', 'Status'].map((h) => <th key={h} className="px-4 py-2.5 text-left">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.records.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(r.date)}</td>
                    <td className="px-4 py-3">{r.subject || data.course.title}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.periodNumber ? `Period ${r.periodNumber}` : '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.fromTime ? `${r.fromTime}–${r.toTime}` : '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{p.total} record{p.total === 1 ? '' : 's'}, page {p.page} of {p.totalPages}</span>
            <span className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={p.page <= 1} onClick={() => set('page', p.page - 1)}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={p.page >= p.totalPages} onClick={() => set('page', p.page + 1)}>Next</Button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Subject-wise attendance of one student. Students see themselves (the server
 * ignores any other id); admins pass `studentId`.
 */
const StudentAttendanceView = ({ studentId = '', subjectId = '', onSelectSubject }) => {
  const [year, setYear] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const request = useRef(0);

  const load = useCallback(async () => {
    const current = ++request.current;
    setError('');
    try {
      const res = await api.get('/api/attendance/summary', {
        params: { studentId: studentId || undefined, academicYear: year || undefined },
      });
      if (current === request.current) setData(res.data);
    } catch (err) {
      if (current === request.current) { setData(null); setError(err.response?.data?.message || 'Could not load attendance'); }
    }
  }, [studentId, year]);

  useEffect(() => { load(); }, [load]);

  if (error) return <ErrorState title="Unable to load attendance" message={error} onRetry={load} />;
  if (!data) return <Skeleton />;
  if (subjectId) {
    return <Detail studentId={studentId} subjectId={subjectId} academicYear={year} onBack={() => onSelectSubject('')} />;
  }

  const { student, class: cls, courses, overall } = data;
  return (
    <div className="space-y-5">
      <div className="card p-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3 text-sm">
          {[['Student', student.name], ['Student ID', student.studentId], ['Roll number', student.rollNumber], ['Class', cls?.name], ['Section', student.section], ...(data.academicYears.length > 1 ? [] : [['Academic year', data.academicYear]])].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100 break-words">{value || '—'}</dd>
            </div>
          ))}
        </dl>
        {data.academicYears.length > 1 && (
          <Field label="Academic year" className="md:w-48">
            <select className={inputClass} value={data.academicYear} onChange={(e) => setYear(e.target.value)}>
              {data.academicYears.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <Stat label="Overall attendance" value={pct(overall.percentage)} tone="text-indigo-600 dark:text-indigo-400" />
        <Stat label="Recorded lectures" value={overall.lectures} />
        <Stat label="Present" value={overall.present} tone="text-emerald-600 dark:text-emerald-400" />
        <Stat label="Absent" value={overall.absent} tone="text-rose-600 dark:text-rose-400" />
        <Stat label="Late" value={overall.late} tone="text-amber-600 dark:text-amber-400" />
        <Stat label="Subjects monitored" value={courses.length} />
      </div>

      {courses.length === 0 ? (
        <div className="card p-10 text-center"><FiInbox className="mx-auto text-3xl text-slate-400" /><p className="mt-2 text-sm text-slate-500">No subjects have been assigned to this class yet.</p></div>
      ) : (
        <ul className="space-y-3">
          {courses.map((c) => (
            <li key={c.subjectId || 'none'} className="card p-4 sm:p-5 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-[2fr_1.5fr_repeat(5,minmax(0,0.8fr))_auto] gap-3 items-center text-sm">
                <div className="col-span-2 lg:col-span-1 min-w-0">
                  <p className="font-bold text-slate-900 dark:text-slate-100 break-words">{c.title}</p>
                  <p className="text-[11px] font-mono text-slate-500">{c.code}</p>
                </div>
                <div className="col-span-2 lg:col-span-1">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">Teacher</p>
                  <p className="text-slate-800 dark:text-slate-200">{c.teacher}</p>
                </div>
                {[['Lectures', c.lectures], ['Present', c.present], ['Absent', c.absent], ['Late', c.late], ['Attendance', pct(c.percentage)]].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{value}</p>
                  </div>
                ))}
                <Button variant="primary" size="sm" className="col-span-2 sm:col-span-4 lg:col-span-1" onClick={() => onSelectSubject(c.subjectId || 'none')}>View Details</Button>
              </div>
              <SubjectBar percentage={c.percentage} />
            </li>
          ))}
        </ul>
      )}
      <Legend />
      <FormulaNote text={data.formula} />
    </div>
  );
};

export default StudentAttendanceView;
