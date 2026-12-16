import React, { useState, useEffect, useCallback } from 'react';
import { FiBarChart2, FiInbox } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import { formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import AssignmentPicker from './AssignmentPicker';
import { AttendanceBar, FormulaNote, Legend, SemesterPills } from './attendanceUi';

/** Per-student totals and per-session counts for one class + subject. */
const ClassOverview = ({ assignments, refreshKey = 0 }) => {
  const [key, setKey] = useState('');
  const [semesters, setSemesters] = useState([]);
  const [term, setTerm] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selected = assignments.find((a) => a.key === key) || null;

  useEffect(() => {
    if (!selected) { setSemesters([]); setTerm(''); return; }
    api.get('/api/attendance/semesters', { params: { classId: selected.classId } })
      .then((res) => {
        const list = res.data.semesters || [];
        setSemesters(list);
        setTerm(list[0] ? `${list[0].academicYear}|${list[0].semester}` : '');
      })
      .catch(() => { setSemesters([]); setTerm(''); });
  }, [selected]);

  const load = useCallback(async () => {
    if (!selected) { setData(null); return; }
    const [academicYear = '', semester = ''] = term.split('|');
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/class-summary', {
        params: { classId: selected.classId, subjectId: selected.subjectId, academicYear: academicYear || undefined, semester: semester || undefined },
      });
      setData(res.data);
    } catch (err) {
      setData(null);
      setError(err.response?.data?.message || 'Could not load the class overview');
    } finally {
      setLoading(false);
    }
  }, [selected, term]);

  useEffect(() => { load(); }, [load, refreshKey]);

  return (
    <div className="space-y-5">
      <div className="card p-5 space-y-4">
        <div className="max-w-xl"><AssignmentPicker assignments={assignments} value={key} onChange={setKey} /></div>
        {semesters.length > 0 && <SemesterPills semesters={semesters} value={term} onChange={setTerm} />}
      </div>

      {!selected ? (
        <EmptyState icon={FiBarChart2} title="Select a class and subject" description="See attendance totals for every student and every recorded session." />
      ) : loading ? (
        <div className="card p-6 space-y-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
      ) : error ? (
        <ErrorState title="Unable to load overview" message={error} onRetry={load} />
      ) : data ? (
        <>
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800"><h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Students</h3></div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>{['Roll', 'Student', 'Lectures', 'Present', 'Absent', 'Late', 'Excused', 'Attendance'].map((h) => <th key={h} className="px-4 py-2.5 text-left whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.students.map((s) => (
                    <tr key={s._id}>
                      <td className="px-4 py-2.5 text-slate-500">{s.rollNumber}</td>
                      <td className="px-4 py-2.5"><p className="font-medium text-slate-900 dark:text-slate-100">{s.name}</p><p className="text-[11px] font-mono text-slate-500">{s.studentId}</p></td>
                      <td className="px-4 py-2.5">{s.lectures}</td>
                      <td className="px-4 py-2.5 text-emerald-600 dark:text-emerald-400">{s.present}</td>
                      <td className="px-4 py-2.5 text-rose-600 dark:text-rose-400">{s.absent}</td>
                      <td className="px-4 py-2.5 text-amber-600 dark:text-amber-400">{s.late}</td>
                      <td className="px-4 py-2.5 text-sky-600 dark:text-sky-400">{s.excused}</td>
                      <td className="px-4 py-2.5 min-w-[10rem]"><AttendanceBar percentage={s.percentage} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800"><h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recorded Sessions ({data.sessions.length})</h3></div>
            {data.sessions.length === 0 ? (
              <div className="px-6 py-10 text-center"><FiInbox className="mx-auto text-3xl text-slate-400" /><p className="mt-2 text-sm text-slate-500">No attendance has been recorded for this subject yet.</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>{['Date', 'Period', 'Time', 'Present', 'Absent', 'Late', 'Excused', 'Not Marked'].map((h) => <th key={h} className="px-4 py-2.5 text-left whitespace-nowrap">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {data.sessions.map((s) => (
                      <tr key={`${s.date}-${s.periodNumber}`}>
                        <td className="px-4 py-2.5 whitespace-nowrap">{formatDate(s.date)}</td>
                        <td className="px-4 py-2.5">{s.periodNumber ?? '—'}</td>
                        <td className="px-4 py-2.5">{s.startTime ? `${s.startTime}–${s.endTime}` : '—'}</td>
                        <td className="px-4 py-2.5 text-emerald-600 dark:text-emerald-400">{s.present}</td>
                        <td className="px-4 py-2.5 text-rose-600 dark:text-rose-400">{s.absent}</td>
                        <td className="px-4 py-2.5 text-amber-600 dark:text-amber-400">{s.late}</td>
                        <td className="px-4 py-2.5 text-sky-600 dark:text-sky-400">{s.excused}</td>
                        <td className="px-4 py-2.5 text-slate-500">{s.notMarked}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <Legend />
          <FormulaNote text={data.formula} />
        </>
      ) : null}
    </div>
  );
};

export default ClassOverview;
