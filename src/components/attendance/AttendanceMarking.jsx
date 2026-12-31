import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from 'react-toastify';
import { FiCheck, FiSave, FiUsers, FiAlertTriangle, FiRotateCcw, FiClock, FiX } from 'react-icons/fi';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import Modal from '../modals/Modal';
import Button from '../forms/Button';
import api from '../../utils/api';
import { formatDate, getInitials } from '../../utils/helpers';
import AssignmentPicker from './AssignmentPicker';
import { Field, inputClass, Skeleton } from './fields';
import { StatusBadge, STATUS_META } from './attendanceUi';

const OPTIONS = [
  { value: 'present', label: 'Present', on: 'bg-emerald-600 border-emerald-600 text-white' },
  { value: 'absent', label: 'Absent', on: 'bg-rose-600 border-rose-600 text-white' },
  { value: 'late', label: 'Late', on: 'bg-amber-500 border-amber-500 text-white' },
  { value: 'excused', label: 'Excused', on: 'bg-sky-600 border-sky-600 text-white' },
];
const KINDS = ['present', 'absent', 'late', 'excused'];
const keyOf = (l) => (l.number === null || l.number === undefined ? 'none' : String(l.number));
const lectureLabel = (l) =>
  `${l.number ? `Period ${l.number}` : 'No period recorded'}${l.startTime ? `, ${l.startTime}–${l.endTime}` : ''}${l.recorded ? ' (saved)' : ''}`;

/**
 * Class → subject → date → lecture → roster → save.
 * Students start as "Not Marked" and are never saved unless someone picks a status.
 */
const AttendanceMarking = ({ assignments, today, initial, onSaved, dirtyRef }) => {
  const [key, setKey] = useState(initial?.key || '');
  const [date, setDate] = useState(initial?.date || today);
  const [lectures, setLectures] = useState(null);
  const [manualAllowed, setManualAllowed] = useState(false);
  const [lectureError, setLectureError] = useState('');
  const [choice, setChoice] = useState('');
  const [manual, setManual] = useState({ number: '', startTime: '', endTime: '' });

  const [data, setData] = useState(null);
  const [local, setLocal] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [review, setReview] = useState(null);
  const lectureRequest = useRef(0);
  const rosterRequest = useRef(0);

  const selected = assignments.find((a) => a.key === key) || null;
  const lecture = lectures?.find((l) => keyOf(l) === choice) || null;
  const periodNumber = choice === 'manual' ? Number(manual.number) || null : lecture?.number ?? null;
  const ready = Boolean(selected && choice && (choice !== 'manual' || manualAllowed));

  const original = useMemo(() => Object.fromEntries((data?.roster || []).map((s) => [s._id, s.status])), [data]);
  const changed = useMemo(
    () => (data?.roster || []).filter((s) => local[s._id] && local[s._id] !== original[s._id]),
    [data, local, original]
  );
  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, excused: 0, notMarked: 0 };
    (data?.roster || []).forEach((s) => {
      const v = local[s._id];
      if (!v) c.notMarked += 1;
      else if (c[v] !== undefined) c[v] += 1;
    });
    return c;
  }, [data, local]);

  useEffect(() => { if (dirtyRef) dirtyRef.current = changed.length > 0; }, [changed.length, dirtyRef]);

  useEffect(() => {
    if (!changed.length) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed.length]);

  const keepChanges = () => changed.length > 0 && !window.confirm('Discard the unsaved attendance changes?');
  const clearRoster = () => { rosterRequest.current += 1; setData(null); setLocal({}); setError(''); setLoading(false); };
  const changeSelection = (next) => {
    if (keepChanges()) return false;
    setKey(next); setChoice(''); setLectures(null); clearRoster();
    return true;
  };
  const changeDate = (next) => {
    if (!next || keepChanges()) return;
    setDate(next); setChoice(''); setLectures(null); clearRoster();
  };
  const changeLecture = (next) => {
    if (keepChanges()) return;
    setChoice(next); clearRoster();
  };

  const loadLectures = useCallback(async () => {
    const request = ++lectureRequest.current;
    setLectureError('');
    if (!selected) { setLectures(null); return; }
    try {
      const res = await api.get('/api/attendance/lectures', {
        params: { classId: selected.classId, subjectId: selected.subjectId, date },
      });
      if (request !== lectureRequest.current) return;
      const list = res.data.lectures || [];
      setLectures(list);
      setManualAllowed(res.data.manualAllowed);
      const wanted = initial && initial.key === selected.key && initial.date === date ? keyOf({ number: initial.periodNumber }) : '';
      setChoice((current) => current || (list.some((l) => keyOf(l) === wanted) ? wanted : list.length === 1 ? keyOf(list[0]) : ''));
    } catch (err) {
      if (request !== lectureRequest.current) return;
      setLectures(null);
      setLectureError(err.response?.data?.message || 'Could not load the timetable');
    }
  }, [selected, date, initial]);

  useEffect(() => { loadLectures(); }, [loadLectures]);

  const loadRoster = useCallback(async () => {
    if (!ready) return;
    const request = ++rosterRequest.current;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/roster', {
        params: { classId: selected.classId, subjectId: selected.subjectId, date, periodNumber: periodNumber || undefined },
      });
      if (request !== rosterRequest.current) return;
      setData(res.data);
      setLocal(Object.fromEntries(res.data.roster.map((s) => [s._id, s.status])));
    } catch (err) {
      if (request !== rosterRequest.current) return;
      setData(null);
      setError(err.response?.data?.message || 'Could not load the student list');
    } finally {
      if (request === rosterRequest.current) setLoading(false);
    }
  }, [ready, selected, date, periodNumber]);

  useEffect(() => { loadRoster(); }, [loadRoster]);

  const markAll = (status) => setLocal(Object.fromEntries(data.roster.map((s) => [s._id, status])));
  const markRemaining = () => setLocal((prev) => Object.fromEntries(data.roster.map((s) => [s._id, prev[s._id] || 'present'])));
  const setStatus = (id, status) => setLocal((prev) => ({ ...prev, [id]: status }));
  const reset = () => setLocal({ ...original });

  const lectureText = choice === 'manual'
    ? lectureLabel({ number: Number(manual.number) || null, startTime: manual.startTime, endTime: manual.endTime })
    : lecture ? lectureLabel({ ...lecture, recorded: false }) : '';
  const overwrites = changed.filter((s) => original[s._id]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.post('/api/attendance/session', {
        classId: selected.classId,
        subjectId: selected.subjectId,
        academicYear: selected.academicYear,
        date,
        period: choice === 'manual'
          ? { number: periodNumber || undefined, startTime: manual.startTime || undefined, endTime: manual.endTime || undefined }
          : { number: periodNumber || undefined },
        // Only true once the user has seen the list of statuses being replaced
        overwrite: overwrites.length > 0 || Boolean(review?.conflicts),
        records: changed.map((s) => ({ studentId: s._id, status: local[s._id] })),
      });
      setReview(null);
      toast.success(`Attendance saved (${res.data.created} new, ${res.data.updated} changed)`);
      await Promise.all([loadRoster(), loadLectures()]);
      onSaved?.();
    } catch (err) {
      const d = err.response?.data;
      if (d?.code === 'CONFIRM_OVERWRITE') setReview({ conflicts: d.changes || [] });
      else toast.error(d?.message || 'Could not save attendance');
    } finally {
      setSaving(false);
    }
  };

  if (assignments.length === 0) {
    return <EmptyState icon={FiUsers} title="No classes or subjects available" description="There are no class and subject assignments yet. Please contact the administrator." />;
  }

  const replaced = review?.conflicts || overwrites.map((s) => ({ studentId: s._id, name: s.name, from: original[s._id], to: local[s._id] }));

  return (
    <div className="space-y-5">
      <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AssignmentPicker assignments={assignments} value={key} onChange={changeSelection} disabled={saving} />
        <Field label="Attendance date">
          <input type="date" className={inputClass} value={date} max={today} disabled={saving} onChange={(e) => changeDate(e.target.value)} />
        </Field>
        <Field label="Lecture / period">
          <select className={inputClass} value={choice} disabled={!lectures || saving} onChange={(e) => changeLecture(e.target.value)}>
            <option value="">{selected ? 'Select lecture' : 'Select a subject first'}</option>
            {(lectures || []).map((l) => <option key={keyOf(l)} value={keyOf(l)}>{lectureLabel(l)}</option>)}
            {manualAllowed && <option value="manual">Enter a period manually</option>}
          </select>
        </Field>
        {selected?.teacherName && (
          <p className="sm:col-span-2 xl:col-span-4 text-xs text-slate-500 dark:text-slate-400">Assigned teacher: <strong>{selected.teacherName}</strong></p>
        )}
        {choice === 'manual' && (
          <div className="sm:col-span-2 xl:col-span-4 grid grid-cols-3 gap-3">
            {[['number', 'Period no.', 'number'], ['startTime', 'From', 'time'], ['endTime', 'To', 'time']].map(([k, label, type]) => (
              <Field key={k} label={label}>
                <input
                  type={type} className={inputClass} value={manual[k]} disabled={saving}
                  min={type === 'number' ? 1 : undefined} max={type === 'number' ? 20 : undefined}
                  onChange={(e) => {
                    const { value } = e.target;
                    if (k === 'number') { if (keepChanges()) return; clearRoster(); }
                    setManual((m) => ({ ...m, [k]: value }));
                  }}
                />
              </Field>
            ))}
          </div>
        )}
      </div>

      {lectureError && <ErrorState title="Unable to load lectures" message={lectureError} onRetry={loadLectures} />}
      {selected && lectures && !lectures.some((l) => l.timetabled) && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <FiClock className="mt-0.5 flex-shrink-0" />
          <span>
            No lecture is timetabled for this class and subject on {formatDate(date)}.
            {manualAllowed ? ' You can enter a period manually.' : ' Choose another date, or ask the administrator to update the timetable.'}
          </span>
        </div>
      )}

      {!ready ? (
        <EmptyState icon={FiUsers} title="Choose a lecture" description="Select the class, subject, date and lecture to see the student list." />
      ) : loading ? (
        <Skeleton />
      ) : error ? (
        <ErrorState title="Unable to load students" message={error} onRetry={loadRoster} />
      ) : data && data.roster.length === 0 ? (
        <EmptyState icon={FiUsers} title="No students enrolled" description="There are no active students in this class." />
      ) : data ? (
        <div className="card p-0">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{data.class.name}, {data.subject?.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lectureText || 'Manual session'} on {formatDate(date)}
                {data.saved && `. Saved${data.saved.by ? ` by ${data.saved.by}` : ''} on ${formatDate(data.saved.at)}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">Total: {data.roster.length}</span>
              {KINDS.map((s) => <span key={s} className={`px-2 py-1 rounded-full border ${STATUS_META[s].cls}`}>{STATUS_META[s].label}: {counts[s]}</span>)}
              <span className={`px-2 py-1 rounded-full border ${STATUS_META.not_marked.cls}`}>Not Marked: {counts.notMarked}</span>
            </div>
          </div>

          <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800">
            <Button size="sm" variant="secondary" icon={FiCheck} onClick={() => markAll('present')} disabled={saving}>Mark All Present</Button>
            <Button size="sm" variant="secondary" icon={FiX} onClick={() => markAll('absent')} disabled={saving}>Mark All Absent</Button>
            <Button size="sm" variant="secondary" onClick={markRemaining} disabled={saving || counts.notMarked === 0}>Mark Remaining Present</Button>
            <Button size="sm" variant="ghost" icon={FiRotateCcw} onClick={reset} disabled={saving || changed.length === 0}>Reset Changes</Button>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.roster.map((s) => {
              const current = local[s._id] || null;
              const edited = current !== (original[s._id] || null);
              return (
                <li key={s._id} className="px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-3">
                    {s.avatar?.startsWith('http') ? (
                      <img src={s.avatar} alt="" className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <span className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">{getInitials(s.name)}</span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{s.name}</p>
                      <p className="text-[11px] text-slate-500 break-all">ID {s.studentId}, Roll {s.rollNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {!current && <StatusBadge status={null} />}
                    <div role="radiogroup" aria-label={`Attendance for ${s.name}`} className="flex flex-wrap gap-1.5">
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
                    {edited && (
                      <button type="button" disabled={saving} onClick={() => setStatus(s._id, original[s._id] || null)} aria-label={`Clear change for ${s.name}`} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                        Clear
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="sticky bottom-0 z-10 px-5 py-4 border-t border-slate-200 dark:border-slate-800 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400" role="status">
              {changed.length === 0 ? 'No unsaved changes.' : `${changed.length} change${changed.length === 1 ? '' : 's'} to save.`}
              {counts.notMarked > 0 && ` ${counts.notMarked} not marked.`}
            </p>
            <Button variant="primary" icon={FiSave} onClick={() => setReview({})} disabled={changed.length === 0 || saving} className="w-full sm:w-auto">Save Attendance</Button>
          </div>
        </div>
      ) : null}

      <Modal isOpen={Boolean(review) && Boolean(data)} onClose={() => !saving && setReview(null)} title="Save attendance" size="md">
        {review && data && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              {[['Class', data.class.name], ['Subject', data.subject?.name], ['Lecture', lectureText || 'Manual session'], ['Date', formatDate(date)],
                ['Students', data.roster.length], ['Present', counts.present], ['Absent', counts.absent], ['Late', counts.late],
                ['Excused', counts.excused], ['Not Marked', counts.notMarked]].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-1">
                  <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
                  <dd className="font-semibold text-right text-slate-900 dark:text-slate-100">{value}</dd>
                </div>
              ))}
            </dl>
            {counts.notMarked > 0 && (
              <p className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                <FiAlertTriangle className="mt-0.5 flex-shrink-0" />
                {counts.notMarked} student{counts.notMarked === 1 ? ' is' : 's are'} still Not Marked. They will not be saved, and will not count as absent.
              </p>
            )}
            {replaced.length > 0 && (
              <div>
                <p className="mb-1.5 font-semibold text-amber-800 dark:text-amber-300">These saved statuses will be replaced</p>
                <ul className="max-h-40 overflow-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
                  {replaced.map((c) => (
                    <li key={c.studentId} className="flex items-center justify-between gap-3 px-3 py-2">
                      <span className="truncate text-slate-900 dark:text-slate-100">{c.name}</span>
                      <span className="flex items-center gap-2 flex-shrink-0"><StatusBadge status={c.from} /> to <StatusBadge status={c.to} /></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReview(null)} disabled={saving}>Back to roster</Button>
              <Button variant="primary" icon={FiCheck} onClick={save} loading={saving}>Confirm and save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AttendanceMarking;
