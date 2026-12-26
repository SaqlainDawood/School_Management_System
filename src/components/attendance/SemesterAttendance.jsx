import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiCalendar, FiInbox, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import Button from '../forms/Button';
import { formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import { AttendanceBar, Legend, FormulaNote, SemesterPills, StatusBadge } from './attendanceUi';

const PAGE_SIZE = 15;

const StatBox = ({ label, value, tone = '' }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 px-3 py-3 text-center">
    <p className={`text-xl font-bold ${tone || 'text-slate-900 dark:text-slate-100'}`}>{value}</p>
    <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);

/**
 * Semester -> course list -> course detail.
 * Used by students (own data), parents (linked child) and admins (any student).
 * Every request is authorised on the server; `studentId` is ignored for students.
 */
const SemesterAttendance = ({ studentId = '' }) => {
  const [semesters, setSemesters] = useState([]);
  const [term, setTerm] = useState('');
  const [semLoading, setSemLoading] = useState(true);

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [course, setCourse] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const termParams = useMemo(() => {
    const [academicYear = '', semester = ''] = term.split('|');
    return { academicYear, semester };
  }, [term]);

  const loadSemesters = useCallback(async () => {
    setSemLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/semesters', { params: { studentId: studentId || undefined } });
      const list = [...new Set((res.data.semesters || []).map((s) => s.academicYear).filter(Boolean))]
        .map((y) => ({ academicYear: y, semester: '', label: y }));
      setSemesters(list);
      setTerm(list[0] ? `${list[0].academicYear}|${list[0].semester}` : '');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load academic years');
      setSemesters([]);
    } finally {
      setSemLoading(false);
    }
  }, [studentId]);

  useEffect(() => { setCourse(null); setSummary(null); loadSemesters(); }, [loadSemesters]);

  const loadSummary = useCallback(async () => {
    if (!term) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/summary', { params: { studentId: studentId || undefined, ...termParams } });
      setSummary(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load attendance');
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [studentId, term, termParams]);

  useEffect(() => { setCourse(null); loadSummary(); }, [loadSummary]);

  const openCourse = async (c) => {
    setCourse(c);
    setDetail(null);
    setDetailError('');
    setStatusFilter('');
    setPage(1);
    setFrom('');
    setTo('');
    setDetailLoading(true);
    try {
      const res = await api.get('/api/attendance/details', {
        params: { studentId: studentId || undefined, subjectId: c.subjectId || 'none', ...termParams },
      });
      setDetail(res.data);
    } catch (err) {
      setDetailError(err.response?.data?.message || 'Could not load attendance details');
    } finally {
      setDetailLoading(false);
    }
  };

  const records = useMemo(() => {
    const list = detail?.records || [];
    return list.filter((r) => {
      const day = String(r.date).slice(0, 10);
      return (!statusFilter || r.status === statusFilter) && (!from || day >= from) && (!to || day <= to);
    });
  }, [detail, statusFilter, from, to]);
  const pages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const pageRows = records.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ---------------- Detail screen ----------------
  if (course) {
    const st = detail?.statistics;
    return (
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
        <Button variant="secondary" size="sm" icon={FiArrowLeft} onClick={() => setCourse(null)}>Back to subjects</Button>

        <div className="card p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                {semesters.find((s) => `${s.academicYear}|${s.semester}` === term)?.label || 'Academic year'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{course.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {course.code && course.code !== '-' ? `${course.code} · ` : ''}Teacher: {course.teacher || detail?.course?.teacher || '—'}
              </p>
            </div>
            <div className="md:w-64"><AttendanceBar percentage={st ? st.percentage : course.percentage} /></div>
          </div>
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-3">
            <StatBox label="Lectures" value={st ? st.lectures : course.lectures} />
            <StatBox label="Present" value={st ? st.present : course.present} tone="text-emerald-600 dark:text-emerald-400" />
            <StatBox label="Absent" value={st ? st.absent : course.absent} tone="text-rose-600 dark:text-rose-400" />
            <StatBox label="Late" value={st ? st.late : course.late} tone="text-amber-600 dark:text-amber-400" />
            <StatBox label="Excused" value={st ? st.excused : course.excused} tone="text-sky-600 dark:text-sky-400" />
            <StatBox label="Percentage" value={(st ? st.percentage : course.percentage) === null ? '—' : `${st ? st.percentage : course.percentage}%`} />
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Attendance History</h3>
            {[['From', from, setFrom], ['To', to, setTo]].map(([l, v, set]) => (
              <label key={l} className="text-xs text-slate-500">{l} <input type="date" value={v} onChange={(e) => { set(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5" /></label>
            ))}
            <select
              value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              aria-label="Filter by status"
              className="text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2"
            >
              <option value="">All statuses</option>
              {['present', 'absent', 'late', 'excused', 'holiday'].map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>

          {detailLoading ? (
            <div className="p-6 space-y-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="h-9 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
          ) : detailError ? (
            <div className="p-6"><ErrorState title="Unable to load details" message={detailError} onRetry={() => openCourse(course)} /></div>
          ) : records.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <FiInbox className="mx-auto text-3xl text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{statusFilter || from || to ? 'No records match these filters' : 'No attendance recorded yet'}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Lectures appear here once the teacher marks attendance. Unmarked lectures are not counted as absences.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      {['Sr. No.', 'Date', 'Lecture', 'From', 'To', 'Subject', 'Status'].map((h) => <th key={h} className="px-4 py-2.5 text-left whitespace-nowrap">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pageRows.map((r, i) => (
                      <tr key={r._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="px-4 py-2.5 text-slate-500">{(page - 1) * PAGE_SIZE + i + 1}</td>
                        <td className="px-4 py-2.5 whitespace-nowrap">{formatDate(r.date)}</td>
                        <td className="px-4 py-2.5 whitespace-nowrap">{r.periodNumber ? `Period ${r.periodNumber}` : '—'}</td>
                        <td className="px-4 py-2.5">{r.fromTime || '—'}</td>
                        <td className="px-4 py-2.5">{r.toTime || '—'}</td>
                        <td className="px-4 py-2.5">{r.subject || '—'}</td>
                        <td className="px-4 py-2.5"><StatusBadge status={r.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pages > 1 && (
                <div className="flex items-center justify-between px-5 py-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <span>{records.length} records</span>
                  <div className="flex items-center gap-2">
                    <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="p-1.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40"><FiChevronLeft /></button>
                    <span>Page {page} of {pages}</span>
                    <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="p-1.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40"><FiChevronRight /></button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <FormulaNote text={detail?.formula} />
      </motion.div>
    );
  }

  // ---------------- Course list ----------------
  return (
    <div className="space-y-4">
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100"><FiCalendar className="text-indigo-600 dark:text-indigo-400" /> Academic year</div>
        {semLoading ? (
          <SemesterPills semesters={[]} loading />
        ) : semesters.length === 0 && !error ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No academic period is available yet.</p>
        ) : (
          <SemesterPills semesters={semesters} value={term} onChange={setTerm} />
        )}

        {error ? (
          <ErrorState title="Unable to load attendance" message={error} onRetry={() => (semesters.length ? loadSummary() : loadSemesters())} />
        ) : loading ? (
          <div className="space-y-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
        ) : summary && summary.courses.length === 0 ? (
          <div className="py-10 text-center">
            <FiInbox className="mx-auto text-3xl text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">No subjects found</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">No subjects are registered for this class in this academic year.</p>
          </div>
        ) : summary ? (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {summary.student?.name} · {summary.class?.name}{summary.class?.academicYear ? ` · ${summary.class.academicYear}` : ''}
              {summary.profile?.section?.name ? ` · Section ${summary.profile.section.name}` : ''} · ID {summary.student?.studentId} · Roll {summary.profile?.rollNumber || '—'}
            </p>
            {summary.overall && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <StatBox label="Overall" value={summary.overall.percentage === null ? 'No records' : `${summary.overall.percentage}%`} />
                <StatBox label="Lectures" value={summary.overall.lectures} />
                <StatBox label="Present" value={summary.overall.present} />
                <StatBox label="Absent" value={summary.overall.absent} />
                <StatBox label="Subjects" value={summary.courses.length} />
              </div>
            )}

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    {['Sr. No.', 'Subject Code', 'Subject', 'Teacher Name', 'Lectures', 'Present', 'Absent', 'Percentage', 'Action'].map((h) => <th key={h} className="px-4 py-2.5 text-left whitespace-nowrap">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {summary.courses.map((c, i) => (
                    <React.Fragment key={c.subjectId || 'none'}>
                      <tr className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                        <td className="px-4 py-3 font-mono text-xs">{c.code || '—'}</td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{c.title}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.teacher}</td>
                        <td className="px-4 py-3">{c.lectures}</td>
                        <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">{c.present + c.late}</td>
                        <td className="px-4 py-3 text-rose-600 dark:text-rose-400">{c.absent}</td>
                        <td className="px-4 py-3 font-semibold">{c.percentage === null ? '—' : `${c.percentage}%`}</td>
                        <td className="px-4 py-3"><Button size="sm" variant="primary" onClick={() => openCourse(c)}>View Details</Button></td>
                      </tr>
                      <tr><td colSpan={9} className="px-4 pb-3"><AttendanceBar percentage={c.percentage} /></td></tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {summary.courses.map((c) => (
                <div key={c.subjectId || 'none'} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{c.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.code && c.code !== '-' ? `${c.code} · ` : ''}{c.teacher}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div><p className="font-bold text-slate-900 dark:text-slate-100">{c.lectures}</p><p className="text-slate-500">Lectures</p></div>
                    <div><p className="font-bold text-emerald-600 dark:text-emerald-400">{c.present + c.late}</p><p className="text-slate-500">Present</p></div>
                    <div><p className="font-bold text-rose-600 dark:text-rose-400">{c.absent}</p><p className="text-slate-500">Absent</p></div>
                  </div>
                  <AttendanceBar percentage={c.percentage} className="mt-3" />
                  <Button size="sm" variant="primary" onClick={() => openCourse(c)} className="mt-3 w-full">View Details</Button>
                </div>
              ))}
            </div>

            <Legend />
            <FormulaNote text={summary.formula} />
          </>
        ) : null}
      </div>
    </div>
  );
};

export default SemesterAttendance;
