import React, { useState } from 'react';
import api from '../../utils/api';
import Button from '../forms/Button';
import { Field, inputClass } from '../attendance/fields';
import { base, send, useLoad, Loaded, Table, td, day, minutes } from './shared';

const TYPES = ['Weekly Test', 'Monthly Test', 'Class Test', 'Mid-Term Examination', 'Final-Term Examination', 'Annual Examination', 'Practical Examination', 'Mock Examination'];
const STEPS = ['Details', 'Classes', 'Subjects and marks', 'Date sheet', 'Review'];
const key = (p) => `${p.classId}|${p.section}|${p.subjectId}`;

const Form = ({ options, exam, papers: initial, onDone, onCancel }) => {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(() => ({
    name: '', code: '', type: TYPES[3], academicYear: options.classes[0]?.academicYear || '', description: '', instructions: '', startDate: '', endDate: '', revisionReason: '',
    ...(exam || {}),
  }));
  const [cohorts, setCohorts] = useState(() => new Set((initial || []).map((p) => `${p.classId}|${p.section}`)));
  const [papers, setPapers] = useState(() => Object.fromEntries((initial || []).map((p) => [key(p), { ...p }])));

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const years = [...new Set([...options.classes.map((c) => c.academicYear), form.academicYear].filter(Boolean))];
  const classes = options.classes.filter((c) => c.academicYear?.slice(0, 4) === form.academicYear.slice(0, 4));
  const list = Object.values(papers).filter((p) => cohorts.has(`${p.classId}|${p.section}`));
  const label = (classId, section) => `${options.classes.find((c) => c._id === classId)?.name || 'Class'}${section ? ` ${section}` : ''}`;
  const subject = (p) => options.classes.find((c) => c._id === p.classId)?.subjects.find((s) => s._id === p.subjectId);
  const update = (p, patch) => setPapers((all) => ({ ...all, [key(p)]: { ...all[key(p)], ...patch } }));

  const toggleCohort = (classId, section, on) =>
    setCohorts((prev) => {
      const next = new Set(prev);
      if (!on) next.delete(`${classId}|${section}`);
      else {
        // "Whole class" and individual sections exclude each other
        [...next].filter((k) => k.startsWith(`${classId}|`) && (!section || k === `${classId}|`)).forEach((k) => next.delete(k));
        next.add(`${classId}|${section}`);
      }
      return next;
    });
  const togglePaper = (classId, section, s, on) =>
    setPapers((all) => {
      const p = { classId, section, subjectId: s._id, teacherId: s.teacherId, totalMarks: 100, passingMarks: 40, date: '', startTime: '09:00', endTime: '12:00', room: '', invigilatorId: '' };
      const next = { ...all };
      if (on) next[key(p)] = p;
      else delete next[key(p)];
      return next;
    });

  const problem = [
    () => (!form.name || !form.code || !form.academicYear || !form.startDate || !form.endDate ? 'Fill in name, code, academic year and both dates.' : form.endDate < form.startDate ? 'The end date cannot be before the start date.' : ''),
    () => (cohorts.size === 0 ? 'Select at least one class or section.' : ''),
    () => (list.length === 0 ? 'Select at least one subject.' : list.some((p) => !(Number(p.totalMarks) >= 1) || p.passingMarks === '' || Number(p.passingMarks) > Number(p.totalMarks)) ? 'Passing marks cannot be more than total marks.' : ''),
    () => '',
    () => '',
  ][step]();
  const unscheduled = list.filter((p) => !p.date || !p.startTime || !p.endTime).length;

  const save = async (publish) => {
    setBusy(true);
    const body = { ...form, papers: list };
    const saved = await send(exam ? api.put(`${base}/${exam._id}`, body) : api.post(base, body));
    if (saved) {
      if (publish) await send(api.post(`${base}/${saved.examination._id}/publish`));
      onDone(saved.examination._id);
    }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <ol className="flex flex-wrap gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${i === step ? 'bg-indigo-600 border-indigo-600 text-white' : i < step ? 'border-indigo-300 text-indigo-600 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Examination name"><input className={inputClass} value={form.name} onChange={set('name')} /></Field>
          <Field label="Examination code"><input className={inputClass} value={form.code} onChange={set('code')} /></Field>
          <Field label="Examination type">
            <select className={inputClass} value={form.type} onChange={set('type')}>{[...new Set([...TYPES, form.type])].map((t) => <option key={t}>{t}</option>)}</select>
          </Field>
          <Field label="Academic year">
            <select className={inputClass} value={form.academicYear} onChange={set('academicYear')}>{years.map((y) => <option key={y}>{y}</option>)}</select>
          </Field>
          <Field label="Start date"><input type="date" className={inputClass} value={form.startDate} onChange={set('startDate')} /></Field>
          <Field label="End date"><input type="date" className={inputClass} value={form.endDate} min={form.startDate} onChange={set('endDate')} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea className={inputClass} value={form.description} onChange={set('description')} /></Field>
          <Field label="Instructions for students" className="sm:col-span-2"><textarea rows={4} className={inputClass} value={form.instructions} onChange={set('instructions')} /></Field>
        </div>
      )}

      {step === 1 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c) => (
            <fieldset key={c._id} className="card p-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <legend className="font-bold text-slate-900 dark:text-slate-100">{c.name}</legend>
              {['', ...c.sections].map((s) => (
                <label key={s} className="flex items-center gap-2">
                  <input type="checkbox" className="accent-indigo-600" checked={cohorts.has(`${c._id}|${s}`)} onChange={(e) => toggleCohort(c._id, s, e.target.checked)} />
                  {s ? `Section ${s}` : `Whole class (${c.name})`}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}

      {step === 2 && [...cohorts].map((k) => {
        const [classId, section] = k.split('|');
        const subjects = options.classes.find((c) => c._id === classId)?.subjects || [];
        return (
          <div key={k} className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-slate-100">{label(classId, section)}</h3>
            <Table head={['Include', 'Subject', 'Teacher', 'Total marks', 'Passing marks']}>
              {subjects.map((s) => {
                const p = papers[`${k}|${s._id}`];
                return (
                  <tr key={s._id}>
                    <td className={td}><input type="checkbox" className="accent-indigo-600" aria-label={`Include ${s.name} for ${label(classId, section)}`} disabled={!s.teacherId} checked={Boolean(p)} onChange={(e) => togglePaper(classId, section, s, e.target.checked)} /></td>
                    <td className={td}>{s.name}<span className="block text-[11px] text-slate-500">{s.code}</span></td>
                    <td className={td}>{s.teacherName || <span className="text-rose-600">No teacher assigned (set under Classes)</span>}</td>
                    {['totalMarks', 'passingMarks'].map((f) => (
                      <td key={f} className={td}>{p && <input type="number" min="0" aria-label={`${f === 'totalMarks' ? 'Total' : 'Passing'} marks for ${s.name}`} className={`${inputClass} w-24`} value={p[f]} onChange={(e) => update(p, { [f]: e.target.value })} />}</td>
                    ))}
                  </tr>
                );
              })}
            </Table>
          </div>
        );
      })}

      {step === 3 && (
        <Table head={['Class', 'Subject', 'Date', 'Start', 'End', 'Duration', 'Room', 'Invigilator']}>
          {list.map((p) => {
            const name = `${subject(p)?.name} ${label(p.classId, p.section)}`;
            const input = (f, type, width) => <input type={type} aria-label={`${f} of ${name}`} className={`${inputClass} ${width}`} value={p[f]} min={type === 'date' ? form.startDate : undefined} max={type === 'date' ? form.endDate : undefined} onChange={(e) => update(p, { [f]: e.target.value })} />;
            return (
              <tr key={key(p)}>
                <td className={td}>{label(p.classId, p.section)}</td>
                <td className={td}>{subject(p)?.name}</td>
                <td className={td}>{input('date', 'date', 'w-40')}</td>
                <td className={td}>{input('startTime', 'time', 'w-28')}</td>
                <td className={td}>{input('endTime', 'time', 'w-28')}</td>
                <td className={`${td} whitespace-nowrap`}>{minutes(p)}</td>
                <td className={td}>{input('room', 'text', 'w-28')}</td>
                <td className={td}>
                  <select aria-label={`Invigilator of ${name}`} className={`${inputClass} w-40`} value={p.invigilatorId} onChange={(e) => update(p, { invigilatorId: e.target.value })}>
                    <option value="">None</option>
                    {options.teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </td>
              </tr>
            );
          })}
        </Table>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300"><strong>{form.name}</strong> ({form.code}), {form.type}, {form.academicYear}, {day(form.startDate)} to {day(form.endDate)}. {list.length} papers.</p>
          <Table head={['Class', 'Subject', 'Teacher', 'Marks', 'Date', 'Time', 'Room']}>
            {list.map((p) => (
              <tr key={key(p)}>
                <td className={td}>{label(p.classId, p.section)}</td><td className={td}>{subject(p)?.name}</td><td className={td}>{subject(p)?.teacherName}</td>
                <td className={td}>{p.passingMarks}/{p.totalMarks}</td><td className={td}>{day(p.date)}</td><td className={td}>{p.startTime}–{p.endTime}</td><td className={td}>{p.room || '—'}</td>
              </tr>
            ))}
          </Table>
          {unscheduled > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{unscheduled} paper(s) have no date or time. You can save a draft, but not publish.</p>}
          {exam?.status === 'published' && <Field label="Reason for this revision"><input className={inputClass} value={form.revisionReason} onChange={set('revisionReason')} /></Field>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
        <span role="alert" className="text-xs text-rose-600">{problem}</span>
        <div className="flex flex-wrap gap-2">
          {step > 0 && <Button variant="secondary" onClick={() => setStep(step - 1)} disabled={busy}>Previous</Button>}
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)} disabled={Boolean(problem)}>Next</Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => save(false)} disabled={busy || (exam?.status === 'published' && !form.revisionReason)}>{exam?.status === 'published' ? 'Save revision' : 'Save as draft'}</Button>
              {exam?.status !== 'published' && <Button onClick={() => save(true)} disabled={busy || unscheduled > 0}>Save and publish</Button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const ExamWizard = (props) => {
  const state = useLoad(`${base}/setup-options`);
  return <Loaded state={state}>{(options) => <Form options={options} {...props} />}</Loaded>;
};

export default ExamWizard;
