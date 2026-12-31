import React, { useState } from 'react';
import api from '../../utils/api';
import Button from '../forms/Button';
import Modal from '../modals/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import AttendanceTabs from '../attendance/AttendanceTabs';
import { inputClass, Stat } from '../attendance/fields';
import { base, send, useLoad, Loaded, Table, td, Pill, cohort, day, minutes } from './shared';
import Gradebook from './Gradebook';
import QuestionPaperPanel from './QuestionPaperPanel';
import ExamWizard from './ExamWizard';

const Results = ({ exam, papers, publications, onChanged }) => {
  const groups = [...new Map(papers.map((p) => [`${p.classId}|${p.section}`, p])).entries()];
  const [group, setGroup] = useState(groups[0]?.[0] || '');
  const [position, setPosition] = useState(false);
  const [classId, section] = group.split('|');
  const state = useLoad(`${base}/${exam._id}/results?classId=${classId}&section=${encodeURIComponent(section || '')}&position=${position}`);
  const published = publications.find((p) => `${p.classId}|${p.section}` === group);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const publish = async () => {
    setBusy(true);
    if (await send(api.post(`${base}/${exam._id}/results/publish`, { classId, section, position }))) onChanged();
    setBusy(false);
    setConfirm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <select aria-label="Class for results" className={`${inputClass} max-w-xs`} value={group} onChange={(e) => setGroup(e.target.value)}>
          {groups.map(([k, p]) => <option key={k} value={k}>{cohort(p)}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"><input type="checkbox" className="accent-indigo-600" checked={position} onChange={(e) => setPosition(e.target.checked)} /> Show class positions</label>
        {published && <span className="text-sm text-emerald-700 dark:text-emerald-300">{published.amended ? 'Amended and published' : 'Published'}</span>}
      </div>
      <Loaded state={state}>
        {({ results, summary, blockers }) => (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <Stat label="Students" value={summary.students} /><Stat label="Passed" value={summary.passed} /><Stat label="Failed" value={summary.failed} />
              <Stat label="Incomplete" value={summary.incomplete} /><Stat label="Average %" value={summary.average ?? '—'} />
              <Stat label="Highest %" value={summary.highest ?? '—'} /><Stat label="Lowest %" value={summary.lowest ?? '—'} />
            </div>
            <Table head={['Subject', 'Highest', 'Lowest', 'Failed']}>
              {summary.subjects.map((s) => <tr key={s.subject}><td className={td}>{s.subject}</td><td className={td}>{s.highest ?? '—'}</td><td className={td}>{s.lowest ?? '—'}</td><td className={td}>{s.failed}</td></tr>)}
            </Table>
            <Table head={['Roll', 'Student', 'Obtained', '%', 'Grade', 'Result', 'Position']}>
              {results.map((r) => (
                <tr key={r.studentId}>
                  <td className={td}>{r.rollNumber}</td><td className={td}>{r.name}</td><td className={td}>{r.obtained}/{r.total}</td>
                  <td className={td}>{r.percentage ?? '—'}</td><td className={td}>{r.grade || '—'}</td><td className={td}><Pill value={r.result} /></td><td className={td}>{r.position ?? '—'}</td>
                </tr>
              ))}
            </Table>
            {blockers.length > 0 && <ul className="text-sm text-amber-700 dark:text-amber-300 list-disc pl-5">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>}
            <div className="flex justify-end">
              <Button onClick={() => setConfirm(true)} disabled={blockers.length > 0 || exam.status !== 'published' || busy}>{published ? 'Publish amended results' : 'Publish results'}</Button>
            </div>
          </>
        )}
      </Loaded>
      <ConfirmDialog isOpen={confirm} onClose={() => setConfirm(false)} onConfirm={publish} loading={busy} title="Publish results" message="Students will be able to see these results and print their report cards." confirmText="Publish" />
    </div>
  );
};

const View = ({ data, reload, onBack }) => {
  const { examination: exam, papers, publications, audit } = data;
  const [tab, setTab] = useState('papers');
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(null);
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const paper = open && papers.find((p) => p._id === open.id);
  const review = async (action) => {
    if (await send(api.post(`${base}/${exam._id}/papers/${paper._id}/marks/review`, { action, reason }))) { setReason(''); setOpen(null); reload(); }
  };

  if (editing) return <ExamWizard exam={exam} papers={papers} onCancel={() => setEditing(false)} onDone={() => { setEditing(false); reload(); }} />;

  return (
    <div className="space-y-4">
      <div className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{exam.name} <Pill value={exam.status} /></h2>
          <p className="text-sm text-slate-500">{exam.code}, {exam.type}, {exam.academicYear}, {day(exam.startDate)} to {day(exam.endDate)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={onBack}>Back to list</Button>
          {exam.status !== 'archived' && <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
          {exam.status === 'draft' && <Button size="sm" onClick={async () => { if (await send(api.post(`${base}/${exam._id}/publish`))) reload(); }}>Publish date sheet</Button>}
          {exam.status !== 'archived' && <Button variant="danger" size="sm" onClick={() => setConfirm(true)}>{exam.status === 'draft' ? 'Delete' : 'Archive'}</Button>}
        </div>
      </div>
      <AttendanceTabs value={tab} onChange={setTab} tabs={[{ key: 'papers', label: 'Papers and marks' }, { key: 'results', label: 'Results' }, { key: 'history', label: 'History' }]} />
      {tab === 'papers' && (
        <Table head={['Class', 'Subject', 'Teacher', 'Schedule', 'Question paper', 'Marks', 'Missing', 'Absent', '']}>
          {papers.map((p) => (
            <tr key={p._id}>
              <td className={td}>{cohort(p)}</td><td className={td}>{p.subjectName}</td><td className={td}>{p.teacherName}</td>
              <td className={`${td} whitespace-nowrap`}>{day(p.date)} {p.startTime} {minutes(p) && `(${minutes(p)})`}</td>
              <td className={td}><Pill value={p.paperStatus} /></td><td className={td}><Pill value={p.marksStatus} /></td>
              <td className={td}>{p.missing}/{p.students}</td><td className={td}>{p.absent}</td>
              <td className={`${td} whitespace-nowrap`}>
                <Button size="sm" variant="secondary" onClick={() => setOpen({ id: p._id, view: 'file' })}>Paper</Button>{' '}
                <Button size="sm" variant="secondary" onClick={() => setOpen({ id: p._id, view: 'marks' })}>Gradebook</Button>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {tab === 'results' && <Results exam={exam} papers={papers} publications={publications} onChanged={reload} />}
      {tab === 'history' && (
        <Table head={['When', 'Action', 'Detail']}>
          {audit.map((a, i) => <tr key={i}><td className={`${td} whitespace-nowrap`}>{new Date(a.at).toLocaleString()}</td><td className={td}>{a.action}</td><td className={td}>{a.detail}</td></tr>)}
        </Table>
      )}
      <Modal isOpen={Boolean(paper)} onClose={() => setOpen(null)} size="xl" title={paper ? `${cohort(paper)}, ${paper.subjectName}` : ''}>
        {paper && open.view === 'file' && <QuestionPaperPanel examId={exam._id} paper={paper} canReview onChanged={reload} />}
        {paper && open.view === 'marks' && (
          <div className="space-y-3">
            <Gradebook examId={exam._id} paperId={paper._id} />
            {['submitted', 'verified'].includes(paper.marksStatus) && (
              <div className="flex flex-col sm:flex-row gap-2">
                <input className={inputClass} aria-label="Reason for returning" placeholder="Reason (needed to return or reopen)" value={reason} onChange={(e) => setReason(e.target.value)} />
                <Button variant="secondary" disabled={!reason.trim()} onClick={() => review('return')}>{paper.marksStatus === 'verified' ? 'Reopen' : 'Return for correction'}</Button>
                {paper.marksStatus === 'submitted' && <Button onClick={() => review('verify')}>Verify and lock</Button>}
              </div>
            )}
          </div>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={confirm} onClose={() => setConfirm(false)} title={exam.status === 'draft' ? 'Delete draft' : 'Archive examination'}
        message={exam.status === 'draft' ? 'This draft will be removed.' : 'It will be closed to changes. Published results stay visible to students.'}
        onConfirm={async () => { if (await send(api.delete(`${base}/${exam._id}`))) onBack(); }} confirmText="Confirm"
      />
    </div>
  );
};

const ExamDetail = ({ examId, onBack }) => {
  const state = useLoad(`${base}/${examId}`);
  return <Loaded state={state}>{(data) => <View data={data} reload={state.reload} onBack={onBack} />}</Loaded>;
};

export default ExamDetail;
