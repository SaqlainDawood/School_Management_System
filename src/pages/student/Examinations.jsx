import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import { base, useLoad, Loaded, Table, td, Pill, Empty, PrintArea, day, weekday, minutes } from '../../components/examination/shared';
import LegacyResults from './Results';

const DateSheet = ({ exam, student }) => (
  <PrintArea>
    <div className="space-y-3">
      <h3 className="font-bold text-slate-900 dark:text-slate-100">Date sheet: {exam.name}, {student.className} {student.section}</h3>
      <Table head={['Date', 'Day', 'Subject', 'Time', 'Duration', 'Room', 'Marks']}>
        {exam.papers.map((p) => (
          <tr key={p._id}>
            <td className={`${td} whitespace-nowrap`}>{day(p.date)}</td><td className={td}>{weekday(p.date)}</td><td className={td}>{p.subjectName}</td>
            <td className={`${td} whitespace-nowrap`}>{p.startTime}–{p.endTime}</td><td className={td}>{minutes(p)}</td><td className={td}>{p.room || '—'}</td><td className={td}>{p.totalMarks}</td>
          </tr>
        ))}
      </Table>
      {exam.instructions && <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line"><strong>Instructions</strong><br />{exam.instructions}</div>}
    </div>
  </PrintArea>
);

const ReportCard = ({ exam, student, school }) => {
  const r = exam.result;
  return (
    <PrintArea>
      <div className="card p-6 space-y-4">
        <header className="text-center space-y-1">
          {school.logo?.startsWith('http') && <img src={school.logo} alt="" className="h-14 mx-auto" />}
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{school.name}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Report card: {exam.name}, {exam.academicYear}{r.amended ? ' (amended)' : ''}</p>
        </header>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm text-slate-900 dark:text-slate-100">
          {[['Student', r.name], ['Student ID', r.admissionNo], ['Roll number', r.rollNumber], ['Class', `${r.className} ${r.section || ''}`]].map(([k, v]) => (
            <div key={k}><dt className="text-[11px] uppercase text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        <Table head={['Subject', 'Total', 'Obtained', '%', 'Grade', 'Status', 'Remarks']}>
          {r.subjects.map((s) => (
            <tr key={s.subject}>
              <td className={td}>{s.subject}</td><td className={td}>{s.total}</td><td className={td}>{s.obtained ?? '—'}</td>
              <td className={td}>{s.percentage ?? '—'}</td><td className={td}>{s.grade || '—'}</td><td className={td}><Pill value={s.status} /></td><td className={td}>{s.remarks}</td>
            </tr>
          ))}
        </Table>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Total {r.obtained} of {r.total}. {r.percentage === null ? 'Result incomplete' : `${r.percentage}%, grade ${r.grade}, ${r.result === 'pass' ? 'Pass' : 'Fail'}`}
          {r.position ? `. Position ${r.position}` : ''}
        </p>
        <div className="flex justify-between pt-10 text-xs text-slate-600 dark:text-slate-300">
          <span className="border-t border-slate-400 pt-1 px-6">Class teacher</span><span className="border-t border-slate-400 pt-1 px-6">Principal</span>
        </div>
      </div>
    </PrintArea>
  );
};

const Mine = () => {
  const state = useLoad(`${base}/my-exams`);
  const [open, setOpen] = useState(null);
  return (
    <Loaded state={state}>
      {({ examinations, student, school }) => {
        const exam = open && examinations.find((e) => e._id === open.id);
        if (exam) {
          return (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setOpen(null)}>Back to examinations</Button>
                <Button size="sm" onClick={() => window.print()}>Print or save as PDF</Button>
              </div>
              {open.view === 'card' && exam.result ? <ReportCard exam={exam} student={student} school={school} /> : <DateSheet exam={exam} student={student} />}
            </div>
          );
        }
        return examinations.length === 0 ? <Empty>No examinations have been published for your class yet.</Empty> : (
          <ul className="grid md:grid-cols-2 gap-4">
            {examinations.map((e) => (
              <li key={e._id} className="card p-5 space-y-2">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{e.name}</h3>
                <p className="text-sm text-slate-500">{e.type}, {e.academicYear}, {day(e.startDate)} to {day(e.endDate)}</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {e.result ? (e.result.percentage === null ? 'Result: incomplete' : `Result: ${e.result.percentage}% (${e.result.grade})`) : 'Result not published yet'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {e.papers.length > 0 && <Button size="sm" variant="secondary" onClick={() => setOpen({ id: e._id, view: 'sheet' })}>Date sheet</Button>}
                  {e.result && <Button size="sm" onClick={() => setOpen({ id: e._id, view: 'card' })}>Report card</Button>}
                </div>
              </li>
            ))}
          </ul>
        );
      }}
    </Loaded>
  );
};

const StudentExaminations = () => {
  const [tab, setTab] = useState('mine');
  return (
    <div className="space-y-6">
      <AttendanceTabs value={tab} onChange={setTab} tabs={[{ key: 'mine', label: 'My examinations' }, { key: 'legacy', label: 'Earlier results' }]} />
      {tab === 'legacy' ? <LegacyResults /> : (
        <>
          <PageHeader title="My Examinations" subtitle="Date sheets, instructions, results and report cards" />
          <Mine />
        </>
      )}
    </div>
  );
};

export default StudentExaminations;
