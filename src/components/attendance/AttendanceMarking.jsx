import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from 'react-toastify';
import { FiCheck, FiX, FiSave, FiUsers, FiAlertTriangle, FiRotateCcw } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import Modal from '../modals/Modal';
import Button from '../forms/Button';
import api from '../../utils/api';
import AssignmentPicker from './AssignmentPicker';
import { StatusBadge, STATUS_META } from './attendanceUi';

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const OPTIONS = [
  { value: 'present', label: 'Present', on: 'bg-emerald-600 border-emerald-600 text-white' },
  { value: 'absent', label: 'Absent', on: 'bg-rose-600 border-rose-600 text-white' },
  { value: 'late', label: 'Late', on: 'bg-amber-500 border-amber-500 text-white' },
  { value: 'excused', label: 'Excused', on: 'bg-sky-600 border-sky-600 text-white' },
];
const todayISO = () => new Date().toLocaleDateString('en-CA');

/**
 * Take attendance for one class + subject + date (+ period).
 * Every student starts as "Not Marked". Nothing is saved as Absent unless a
 * person explicitly chooses Absent.
 */
const AttendanceMarking = ({ assignments, periods = [], onSaved, requireTimetable = false }) => {
  const [key, setKey] = useState('');
  const [date, setDate] = useState(todayISO());
  const [periodKey, setPeriodKey] = useState('');
  const [manual, setManual] = useState({ number: '', startTime: '', endTime: '' });

  const [data, setData] = useState(null);
  const [local, setLocal] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const selected = assignments.find((a) => a.key === key) || null;
  const dayName = DAYS[new Date(`${date}T00:00:00`).getDay()];

  const periodOptions = useMemo(
    () => periods.filter((p) => selected && p.classId === selected.classId && p.subjectId === selected.subjectId && p.day === dayName)
      .sort((a, b) => a.periodNumber - b.periodNumber),
    [periods, selected, dayName]
  );
  const chosenPeriod = periodKey && periodKey !== 'manual'
    ? periodOptions.find((p) => String(p.periodNumber) === periodKey)
    : null;
  const period = chosenPeriod
    ? { number: chosenPeriod.periodNumber, startTime: chosenPeriod.startTime, endTime: chosenPeriod.endTime }
    : { number: manual.number ? Number(manual.number) : undefined, startTime: manual.startTime || undefined, endTime: manual.endTime || undefined };

  const needsPeriod = requireTimetable && !periodKey;
  const request = useRef(0);

  // Pre-select the timetable period when there is exactly one for this day
  useEffect(() => {
    setPeriodKey(periodOptions.length === 1 ? String(periodOptions[0].periodNumber) : '');
  }, [periodOptions]);

  const loadRoster = useCallback(async () => {
    const id = ++request.current;
    setData(null);
    setLocal({});
    setConfirm(null);
    if (!selected || (periodOptions.length > 0 && !period.number)) { setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/roster', {
        params: { classId: selected.classId, subjectId: selected.subjectId, date, periodNumber: period.number || undefined },
      });
      if (id !== request.current) return;
      setData(res.data);
      setLocal(Object.fromEntries(res.data.roster.map((s) => [s._id, s.status])));
    } catch (err) {
      if (id !== request.current) return;
      setError(err.response?.data?.message || 'Could not load the student list');
    } finally {
      if (id === request.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.key, date, period.number]);

  useEffect(() => { loadRoster(); }, [loadRoster]);

  const original = useMemo(() => Object.fromEntries((data?.roster || []).map((s) => [s._id, s.status])), [data]);
  const changed = useMemo(() => (data?.roster || []).filter((s) => local[s._id] && local[s._id] !== original[s._id]), [data, local, original]);

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, excused: 0, notMarked: 0 };
    (data?.roster || []).forEach((s) => { const v = local[s._id]; if (v && c[v] !== undefined) c[v] += 1; else if (!v) c.notMarked += 1; });
    return c;
  }, [data, local]);

  const setStatus = (id, status) => setLocal((prev) => ({ ...prev, [id]: prev[id] === status ? original[id] ?? null : status }));
  const markRemainingPresent = () => setLocal((prev) => Object.fromEntries(Object.entries(prev).map(([id, v]) => [id, v || 'present'])));
  const markAll = (status) => setLocal(Object.fromEntries(data.roster.map((s) => [s._id, status])));
  const reset = () => setLocal({ ...original });

  const save = async (overwrite = false) => {
    if (changed.length === 0) { toast.info('There are no changes to save'); return; }
    if (needsPeriod) { toast.error('Select a lecture first'); return; }
    if (!overwrite && counts.notMarked > 0 && !window.confirm(`${counts.notMarked} student(s) are not marked and will not be recorded. Save anyway?`)) return;
    setSaving(true);
    try {
      const res = await api.post('/api/attendance/session', {
        classId: selected.classId,
        subjectId: selected.subjectId,
        date,
        period,
        overwrite,
        records: changed.map((s) => ({ studentId: s._id, status: local[s._id] })),
      });
      setConfirm(null);
      toast.success(`Attendance saved (${res.data.created} new, ${res.data.updated} changed)`);
      await loadRoster();
      onSaved?.();
    } catch (err) {
      const d = err.response?.data;
      if (d?.code === 'CONFIRM_OVERWRITE') setConfirm(d.changes || []);
      else toast.error(d?.message || 'Could not save attendance');
    } finally {
      setSaving(false);
    }
  };

  if (assignments.length === 0) {
    return (
      <EmptyState
        icon={FiUsers}
        title="No classes or subjects available"
        description="You have no class and subject assignments yet. Please contact the administrator."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="card p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-2"><AssignmentPicker assignments={assignments} value={key} onChange={setKey} disabled={saving} /></div>
        <div>
          <label htmlFor="att-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">Date</label>
          <input
            id="att-date" type="date" value={date} max={todayISO()} disabled={saving}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
          />
        </div>
        <div>
          <label htmlFor="att-period" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">Period</label>
          <select
            id="att-period" value={periodKey} disabled={!selected || saving} onChange={(e) => setPeriodKey(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:opacity-60"
          >
            <option value="">{periodOptions.length ? 'Select lecture' : 'No timetable lecture'}</option>
            {periodOptions.map((p) => <option key={p.periodNumber} value={p.periodNumber}>Period {p.periodNumber} · {p.startTime}–{p.endTime}</option>)}
            {periodOptions.length === 0 && <option value="manual">Enter manually…</option>}
          </select>
        </div>
        {periodKey === 'manual' && (
          <div className="md:col-span-2 xl:col-span-4 grid grid-cols-3 gap-3">
            {[['number', 'Period no.', 'number'], ['startTime', 'From', 'time'], ['endTime', 'To', 'time']].map(([k, label, type]) => (
              <div key={k}>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">{label}</label>
                <input
                  type={type} min={type === 'number' ? 1 : undefined} max={type === 'number' ? 20 : undefined}
                  value={manual[k]} onChange={(e) => setManual((m) => ({ ...m, [k]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && <p className="text-sm text-slate-600 dark:text-slate-300">Teacher: {selected.teacherName}</p>}
      {selected && periodOptions.length === 0 && requireTimetable && <p className="text-sm text-amber-700 dark:text-amber-300">No lecture is timetabled for this subject on this day. Ask the administrator, or enter the period manually.</p>}

      {!selected ? (
        <EmptyState icon={FiUsers} title="Select a class and subject" description="Choose what you are teaching to see the student list for this session." />
      ) : loading ? (
        <div className="card p-6 space-y-2" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
      ) : error ? (
        <ErrorState title="Unable to load students" message={error} onRetry={loadRoster} />
      ) : data && data.roster.length === 0 ? (
        <EmptyState icon={FiUsers} title="No students enrolled" description="There are no active students enrolled in this class." />
      ) : data ? (
        <div className="card p-0">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{data.class.name} · {data.subject?.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{data.roster.length} students · {data.counts.notMarked} not marked for this session</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              {['present', 'absent', 'late', 'excused'].map((s) => <span key={s} className={`px-2 py-1 rounded-full border ${STATUS_META[s].cls}`}>{STATUS_META[s].label}: {counts[s]}</span>)}
              <span className={`px-2 py-1 rounded-full border ${STATUS_META.not_marked.cls}`}>Not Marked: {counts.notMarked}</span>
            </div>
          </div>

          <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800">
            <Button size="sm" variant="secondary" icon={FiCheck} onClick={markRemainingPresent} disabled={saving || counts.notMarked === 0}>Mark remaining present</Button>
            <Button size="sm" variant="secondary" onClick={() => markAll('present')} disabled={saving}>Mark all present</Button>
            <Button size="sm" variant="secondary" onClick={() => markAll('absent')} disabled={saving}>Mark all absent</Button>
            <Button size="sm" variant="ghost" icon={FiRotateCcw} onClick={reset} disabled={saving || changed.length === 0}>Undo changes</Button>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.roster.map((s) => {
              const current = local[s._id] || null;
              return (
                <li key={s._id} className="px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="w-8 text-xs text-slate-400 text-right">{s.rollNumber}</span>
                    {s.avatar ? <img src={s.avatar} alt="" className="w-8 h-8 rounded-full object-cover" /> : <span className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-bold">{s.name.charAt(0)}</span>}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{s.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{s.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {!current && <StatusBadge status={null} />}
                    <div role="radiogroup" aria-label={`Attendance for ${s.name}`} className="flex gap-1.5">
                      {OPTIONS.map((o) => (
                        <button
                          key={o.value} type="button" role="radio" aria-checked={current === o.value} disabled={saving}
                          onClick={() => setStatus(s._id, o.value)}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                            ${current === o.value ? o.on : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                    {local[s._id] !== original[s._id] && <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">edited</span>}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 sticky bottom-0 rounded-b-xl">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {data.class.name}, {data.subject?.name}, {date}{period.number ? `, period ${period.number}` : ''}. {data.roster.length} students: {counts.present} present, {counts.absent} absent, {counts.late} late, {counts.excused} excused, {counts.notMarked} not marked. {changed.length === 0 ? 'No unsaved changes. Students left as Not Marked are not recorded.' : `${changed.length} student${changed.length === 1 ? '' : 's'} to save. Students left as Not Marked are not recorded.`}
            </p>
            <Button variant="primary" icon={FiSave} onClick={() => save(false)} loading={saving} disabled={changed.length === 0 || needsPeriod} className="w-full sm:w-auto">Save Attendance</Button>
          </div>
        </div>
      ) : null}

      <Modal isOpen={!!confirm} onClose={() => !saving && setConfirm(null)} title="Change existing attendance?" subtitle="These students already have attendance recorded for this session" size="md">
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300">
            <FiAlertTriangle className="mt-0.5 flex-shrink-0" /> Saving will replace the previously recorded status.
          </div>
          <ul className="max-h-60 overflow-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
            {(confirm || []).map((c) => (
              <li key={c.studentId} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span className="truncate text-slate-900 dark:text-slate-100">{c.name}</span>
                <span className="flex items-center gap-2 flex-shrink-0"><StatusBadge status={c.from} /> → <StatusBadge status={c.to} /></span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" icon={FiX} onClick={() => setConfirm(null)} disabled={saving}>Cancel</Button>
            <Button variant="primary" icon={FiCheck} onClick={() => save(true)} loading={saving}>Confirm & Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AttendanceMarking;
