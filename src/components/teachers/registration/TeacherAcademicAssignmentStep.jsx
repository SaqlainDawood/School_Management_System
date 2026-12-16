import React, { useMemo, useState } from 'react';
import {
  FiLayers, FiBook, FiSearch, FiX, FiCheck, FiStar, FiCopy, FiAlertTriangle, FiInfo, FiRefreshCw,
} from 'react-icons/fi';
import { FormSection } from '../../students/enrollment/StepShell';

const Banner = ({ tone = 'rose', icon: Icon, children, action }) => {
  const tones = {
    rose: 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300',
    amber: 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300',
    slate: 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-600 dark:text-slate-300',
  };
  return (
    <div role={tone === 'rose' ? 'alert' : undefined} className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm ${tones[tone]}`}>
      <span className="flex items-start gap-2"><Icon className="mt-0.5 flex-shrink-0" /> <span>{children}</span></span>
      {action}
    </div>
  );
};

const SearchBox = ({ value, onChange, placeholder, label }) => (
  <div className="relative">
    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true" />
    <input
      type="search" value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder} aria-label={label}
      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
    />
  </div>
);

/**
 * form.classIds      → selected classes
 * form.assignments   → [{ classId, subjectId }] (explicit per-class subjects)
 * form.classTeacherClassId → optional homeroom class
 */
const TeacherAcademicAssignmentStep = ({
  form, errors, setField,
  classes, subjects, loading, loadError, onRetry,
  conflictInfo, onConfirmReplace,
}) => {
  const [classQuery, setClassQuery] = useState('');
  const [subjectQuery, setSubjectQuery] = useState('');

  const classMap = useMemo(() => new Map(classes.map((c) => [c._id, c])), [classes]);

  // "classId:subjectId" → name of the teacher who currently holds it
  const occupied = useMemo(() => {
    const map = new Map();
    classes.forEach((c) => {
      (c.subjects || []).forEach((e) => {
        const sid = e.subject?._id || e.subject;
        if (sid && e.teacher) map.set(`${c._id}:${sid}`, e.teacher?.user?.name || 'another teacher');
      });
    });
    return map;
  }, [classes]);

  const filteredClasses = useMemo(() => {
    const q = classQuery.trim().toLowerCase();
    if (!q) return classes;
    return classes.filter((c) => `${c.name} ${c.code} ${c.academicYear}`.toLowerCase().includes(q));
  }, [classes, classQuery]);

  // Subjects offered by EACH class (never the global list).
  // Class.subjects is the source of truth; Subject.classes is a fallback for
  // older records. Only active subjects are offered.
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [String(s._id), s])), [subjects]);

  const classSubjects = useMemo(() => {
    const result = new Map();
    classes.forEach((cls) => {
      const own = new Map();
      (cls.subjects || []).forEach((e) => {
        const id = String(e.subject?._id || e.subject || '');
        const meta = subjectMap.get(id);
        if (id && meta) own.set(id, meta);
      });
      subjects.forEach((s) => {
        const linked = (s.classes || []).some((c) => String(c?._id || c) === String(cls._id));
        if (linked && !own.has(String(s._id))) own.set(String(s._id), s);
      });
      result.set(String(cls._id), [...own.values()].sort((a, b) => a.name.localeCompare(b.name)));
    });
    return result;
  }, [classes, subjects, subjectMap]);

  const visibleSubjectsFor = (classId) => {
    const q = subjectQuery.trim().toLowerCase();
    const list = classSubjects.get(String(classId)) || [];
    if (!q) return list;
    return list.filter((s) => `${s.name} ${s.code} ${s.type || ''}`.toLowerCase().includes(q));
  };

  const [copyNote, setCopyNote] = useState('');

  // Any change to the plan invalidates a previous "replace" confirmation
  const touch = (patch) => {
    setField('confirmClassTeacherOverride', false);
    setField('replaceExistingAssignments', false);
    Object.entries(patch).forEach(([k, v]) => setField(k, v));
  };

  const toggleClass = (classId) => {
    if (form.classIds.includes(classId)) {
      touch({
        classIds: form.classIds.filter((c) => c !== classId),
        assignments: form.assignments.filter((a) => a.classId !== classId),
        classTeacherClassId: form.classTeacherClassId === classId ? '' : form.classTeacherClassId,
      });
    } else {
      touch({ classIds: [...form.classIds, classId] });
    }
  };

  const toggleSubject = (classId, subjectId) => {
    const exists = form.assignments.some((a) => a.classId === classId && a.subjectId === subjectId);
    touch({
      assignments: exists
        ? form.assignments.filter((a) => !(a.classId === classId && a.subjectId === subjectId))
        : [...form.assignments, { classId, subjectId }],
    });
  };

  // Copies a class's chosen subjects to the other selected classes, but only
  // where the destination class actually offers that subject.
  const applyToAll = (sourceClassId) => {
    const source = form.assignments.filter((a) => a.classId === sourceClassId).map((a) => a.subjectId);
    const next = [...form.assignments];
    const copied = [];
    const skipped = [];
    form.classIds.forEach((cid) => {
      if (cid === sourceClassId) return;
      const allowed = new Set((classSubjects.get(String(cid)) || []).map((s) => String(s._id)));
      source.forEach((sid) => {
        const label = `${subjectMap.get(String(sid))?.name || 'Subject'} → ${classMap.get(cid)?.name || 'class'}`;
        if (!allowed.has(String(sid))) { skipped.push(label); return; }
        if (!next.some((a) => a.classId === cid && a.subjectId === sid)) { next.push({ classId: cid, subjectId: sid }); copied.push(label); }
      });
    });
    touch({ assignments: next });
    setCopyNote(
      `${copied.length} assignment${copied.length === 1 ? '' : 's'} copied${copied.length ? ` (${copied.join(', ')})` : ''}.` +
      (skipped.length ? ` Skipped because the class does not offer the subject: ${skipped.join(', ')}.` : '')
    );
  };

  const toggleClassTeacher = (classId) =>
    touch({ classTeacherClassId: form.classTeacherClassId === classId ? '' : classId });

  const subjectCount = new Set(form.assignments.map((a) => a.subjectId)).size;

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading classes and subjects">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 animate-pulse">
            <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((j) => <div key={j} className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800" />)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <Banner tone="rose" icon={FiAlertTriangle} action={
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold underline flex-shrink-0"><FiRefreshCw /> Retry</button>
      }>
        {loadError}
      </Banner>
    );
  }

  if (classes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
        <FiLayers className="mx-auto text-3xl text-slate-400" />
        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          No active classes available
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Academic assignments are optional. You can create the teacher now and assign classes and subjects later, or create the missing
          {' '}classes first from the Academics menu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {errors.assignments && <Banner tone="rose" icon={FiAlertTriangle}>{errors.assignments}</Banner>}
      {errors.classTeacherClassId && <Banner tone="rose" icon={FiAlertTriangle}>{errors.classTeacherClassId}</Banner>}

      {conflictInfo && (conflictInfo.conflicts?.length > 0 || conflictInfo.classTeacherConflict) && (
        <div role="alert" className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm text-amber-900 dark:text-amber-200">
          <p className="flex items-center gap-2 font-semibold"><FiAlertTriangle /> Existing assignments will be replaced</p>
          <ul className="mt-2 ml-6 list-disc space-y-1">
            {(conflictInfo.conflicts || []).map((c) => (
              <li key={`${c.classId}:${c.subjectId}`}>{c.subjectName} in {c.className} is currently taught by <strong>{c.currentTeacher}</strong>.</li>
            ))}
            {conflictInfo.classTeacherConflict && (
              <li>{conflictInfo.classTeacherConflict.className} already has class teacher <strong>{conflictInfo.classTeacherConflict.currentTeacher}</strong>.</li>
            )}
          </ul>
          {form.replaceExistingAssignments || form.confirmClassTeacherOverride ? (
            <p className="mt-3 inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400"><FiCheck /> Replacement confirmed — press Continue.</p>
          ) : (
            <button type="button" onClick={onConfirmReplace} className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors">
              Replace existing teachers
            </button>
          )}
        </div>
      )}

      <FormSection icon={FiLayers} title={`Select Classes (${form.classIds.length} selected)`}>
        <SearchBox value={classQuery} onChange={setClassQuery} placeholder="Search classes by name, code or academic year…" label="Search classes" />
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
          {filteredClasses.map((c) => {
            const selected = form.classIds.includes(c._id);
            return (
              <button
                key={c._id} type="button" onClick={() => toggleClass(c._id)} aria-pressed={selected}
                className={`text-left rounded-lg border px-3 py-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                  ${selected
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-indigo-300'}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{c.name}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">{c.code} · {c.academicYear} · {c.status || 'active'}</span>
                  </span>
                  <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${selected ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-600'}`}>
                    {selected && <FiCheck />}
                  </span>
                </span>
              </button>
            );
          })}
          {filteredClasses.length === 0 && <p className="text-sm text-slate-500 col-span-full">No classes match “{classQuery}”.</p>}
        </div>
      </FormSection>

      {form.classIds.length > 0 && (
        <FormSection icon={FiBook} title="Subjects for Each Class">
          <div className="mb-3">
            <SearchBox value={subjectQuery} onChange={setSubjectQuery} placeholder="Search subjects by name, code or type…" label="Search subjects" />
          </div>
          <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <FiInfo className="mt-0.5 flex-shrink-0" />
            Each class lists only the subjects it offers. Nothing is copied between classes unless you press “Apply to all classes”, and subjects a class does not offer are skipped.
          </p>
          {copyNote && <div className="mb-3"><Banner tone="slate" icon={FiInfo} action={<button type="button" onClick={() => setCopyNote('')} className="text-xs font-semibold underline flex-shrink-0">Dismiss</button>}>{copyNote}</Banner></div>}

          <div className="space-y-3">
            {form.classIds.map((cid) => {
              const cls = classMap.get(cid);
              if (!cls) return null;
              const chosen = form.assignments.filter((a) => a.classId === cid).map((a) => a.subjectId);
              const offered = classSubjects.get(String(cid)) || [];
              const visible = visibleSubjectsFor(cid);
              const isHomeroom = form.classTeacherClassId === cid;
              return (
                <div key={cid} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{cls.name} <span className="font-normal text-slate-400">({cls.code})</span></p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{chosen.length} of {offered.length} subject{offered.length === 1 ? '' : 's'} selected</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button" onClick={() => toggleClassTeacher(cid)} aria-pressed={isHomeroom}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors
                          ${isHomeroom ? 'bg-amber-500 border-amber-500 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        title="Make this teacher the class (homeroom) teacher"
                      >
                        <FiStar /> {isHomeroom ? 'Class Teacher' : 'Make Class Teacher'}
                      </button>
                      {form.classIds.length > 1 && chosen.length > 0 && (
                        <button type="button" onClick={() => applyToAll(cid)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                          <FiCopy /> Apply to all classes
                        </button>
                      )}
                      <button type="button" onClick={() => toggleClass(cid)} aria-label={`Remove ${cls.name}`} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800">
                        <FiX />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1">
                    {visible.map((s) => {
                      const on = chosen.includes(s._id);
                      const heldBy = occupied.get(`${cid}:${s._id}`);
                      return (
                        <button
                          key={s._id} type="button" onClick={() => toggleSubject(cid, s._id)} aria-pressed={on}
                          title={heldBy ? `Currently taught by ${heldBy}` : `${s.name} (${s.type})`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                            ${on ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'}`}
                        >
                          {on && <FiCheck className="text-[11px]" />}
                          {s.name} <span className={on ? 'text-indigo-200' : 'text-slate-400'}>{s.code}</span>
                          {heldBy && <span className={`w-1.5 h-1.5 rounded-full ${on ? 'bg-amber-300' : 'bg-amber-500'}`} aria-label="Already assigned to another teacher" />}
                        </button>
                      );
                    })}
                    {offered.length === 0 && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-3 py-4 text-center">
                        No subjects have been added to {cls.name} yet. Add them from Classes → {cls.name}, then assign them here.
                      </p>
                    )}
                    {offered.length > 0 && visible.length === 0 && <p className="text-sm text-slate-500">No subjects in {cls.name} match “{subjectQuery}”.</p>}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> A dot means another teacher currently holds that subject in that class (you will be asked to confirm replacing them).
          </p>
        </FormSection>
      )}

      <FormSection icon={FiCheck} title="Assignment Summary">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            ['Classes', form.classIds.length],
            ['Subjects', subjectCount],
            ['Class–Subject Pairs', form.assignments.length],
            ['Class Teacher', form.classTeacherClassId ? (classMap.get(form.classTeacherClassId)?.name || 'Yes') : 'None'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 px-2 py-3">
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">{value}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          ))}
        </div>
        {form.classIds.length === 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FiInfo /> Assignments are optional — you can continue without selecting any class and assign them later.
          </p>
        )}
      </FormSection>
    </div>
  );
};

export default TeacherAcademicAssignmentStep;
