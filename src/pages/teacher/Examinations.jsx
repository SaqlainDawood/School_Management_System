import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import Modal from '../../components/modals/Modal';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import { base, useLoad, Loaded, Table, td, Pill, Empty, cohort, day } from '../../components/examination/shared';
import Gradebook from '../../components/examination/Gradebook';
import QuestionPaperPanel from '../../components/examination/QuestionPaperPanel';
import LegacyResults from './Results';

const Duties = () => {
  const state = useLoad(`${base}/my-papers`);
  const [open, setOpen] = useState(null);
  return (
    <Loaded state={state}>
      {({ papers, duties, today }) => {
        const paper = open && papers.find((p) => p._id === open.id);
        return (
          <div className="space-y-4">
            {papers.length === 0 ? <Empty>No examination papers are assigned to you.</Empty> : (
              <Table head={['Examination', 'Class', 'Subject', 'Date', 'Question paper', 'Marks', '']}>
                {papers.map((p) => (
                  <tr key={p._id}>
                    <td className={td}>{p.exam.name}</td><td className={td}>{cohort(p)}</td><td className={td}>{p.subjectName}</td>
                    <td className={`${td} whitespace-nowrap`}>{day(p.date)} {p.startTime}</td>
                    <td className={td}><Pill value={p.paperStatus} /></td><td className={td}><Pill value={p.marksStatus} /></td>
                    <td className={`${td} whitespace-nowrap`}>
                      <Button size="sm" variant="secondary" onClick={() => setOpen({ id: p._id, view: 'file' })}>Question paper</Button>{' '}
                      <Button size="sm" onClick={() => setOpen({ id: p._id, view: 'marks' })}>Marks</Button>
                    </td>
                  </tr>
                ))}
              </Table>
            )}
            {duties.length > 0 && (
              <>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Invigilation duties</h3>
                <Table head={['Date', 'Time', 'Room', 'Class', 'Subject']}>
                  {duties.map((d) => <tr key={d._id}><td className={td}>{day(d.date)}</td><td className={td}>{d.startTime}–{d.endTime}</td><td className={td}>{d.room || '—'}</td><td className={td}>{cohort(d)}</td><td className={td}>{d.subjectName}</td></tr>)}
                </Table>
              </>
            )}
            <Modal isOpen={Boolean(paper)} onClose={() => setOpen(null)} size="xl" title={paper ? `${paper.exam.name}: ${cohort(paper)}, ${paper.subjectName}` : ''}>
              {paper && open.view === 'file' && <QuestionPaperPanel examId={paper.exam._id} paper={paper} canUpload onChanged={state.reload} />}
              {paper && open.view === 'marks' && <Gradebook examId={paper.exam._id} paperId={paper._id} teacher today={today} onChanged={state.reload} />}
            </Modal>
          </div>
        );
      }}
    </Loaded>
  );
};

const TeacherExaminations = () => {
  const [tab, setTab] = useState('duties');
  return (
    <div className="space-y-6">
      <AttendanceTabs value={tab} onChange={setTab} tabs={[{ key: 'duties', label: 'My examinations' }, { key: 'legacy', label: 'Earlier result records' }]} />
      {tab === 'legacy' ? <LegacyResults /> : (
        <>
          <PageHeader title="My Examinations" subtitle="Question papers, marks entry and invigilation" />
          <Duties />
        </>
      )}
    </div>
  );
};

export default TeacherExaminations;
