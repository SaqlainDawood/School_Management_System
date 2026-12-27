import React, { useState } from 'react';
import api from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import { inputClass, Stat } from '../../components/attendance/fields';
import { base, send, useLoad, Loaded, Table, td, Pill, Empty, day } from '../../components/examination/shared';
import ExamWizard from '../../components/examination/ExamWizard';
import ExamDetail from '../../components/examination/ExamDetail';
import LegacyExams from './Exams';

const List = ({ onOpen, onCreate }) => {
  const state = useLoad(base);
  const [search, setSearch] = useState('');
  return (
    <Loaded state={state}>
      {({ examinations: all }) => {
        const count = (p) => all.filter((e) => e.phase === p).length;
        const sum = (f) => all.reduce((n, e) => n + e[f], 0);
        const shown = all.filter((e) => `${e.name} ${e.code} ${e.type} ${e.academicYear}`.toLowerCase().includes(search.toLowerCase()));
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <Stat label="Total" value={all.length} /><Stat label="Drafts" value={count('draft')} /><Stat label="Upcoming" value={count('upcoming')} />
              <Stat label="Ongoing" value={count('ongoing')} /><Stat label="Completed" value={count('completed')} />
              <Stat label="Papers to review" value={sum('papersAwaitingReview')} /><Stat label="Marks to verify" value={sum('marksSubmitted')} />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <input type="search" aria-label="Search examinations" placeholder="Search examinations" className={`${inputClass} max-w-sm`} value={search} onChange={(e) => setSearch(e.target.value)} />
              <Button onClick={onCreate}>New examination</Button>
            </div>
            {shown.length === 0 ? <Empty>No examinations yet.</Empty> : (
              <Table head={['Examination', 'Type', 'Year', 'Dates', 'Marks verified', 'Status', '']}>
                {shown.map((e) => (
                  <tr key={e._id}>
                    <td className={td}>{e.name}<span className="block text-[11px] text-slate-500">{e.code}</span></td>
                    <td className={td}>{e.type}</td><td className={td}>{e.academicYear}</td>
                    <td className={`${td} whitespace-nowrap`}>{day(e.startDate)} to {day(e.endDate)}</td>
                    <td className={td}>{e.marksVerified}/{e.paperCount}</td><td className={td}><Pill value={e.phase} /></td>
                    <td className={td}><Button size="sm" variant="secondary" onClick={() => onOpen(e._id)}>Open</Button></td>
                  </tr>
                ))}
              </Table>
            )}
          </div>
        );
      }}
    </Loaded>
  );
};

const Grading = () => {
  const state = useLoad(`${base}/grade-scale`);
  return <Loaded state={state}>{(data) => <Bands initial={data.bands} />}</Loaded>;
};
const Bands = ({ initial }) => {
  const [bands, setBands] = useState(initial);
  const set = (i, k, v) => setBands((l) => l.map((b, j) => (j === i ? { ...b, [k]: v } : b)));
  return (
    <div className="space-y-3 max-w-2xl">
      <p className="text-sm text-slate-500">A percentage (rounded to 2 decimals) gets the highest grade whose minimum it reaches. Each subject also needs its own passing marks.</p>
      <Table head={['Grade', 'Minimum %', 'Description', '']}>
        {bands.map((b, i) => (
          <tr key={i}>
            {[['grade', 'text'], ['min', 'number'], ['description', 'text']].map(([k, type]) => (
              <td key={k} className={td}><input type={type} aria-label={`${k} ${i + 1}`} className={inputClass} value={b[k]} onChange={(e) => set(i, k, e.target.value)} /></td>
            ))}
            <td className={td}><Button size="sm" variant="ghost" onClick={() => setBands(bands.filter((_, j) => j !== i))}>Remove</Button></td>
          </tr>
        ))}
      </Table>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setBands([...bands, { grade: '', min: '', description: '' }])}>Add grade</Button>
        <Button onClick={() => send(api.put(`${base}/grade-scale`, { bands }))}>Save grading</Button>
      </div>
    </div>
  );
};

const AdminExaminations = () => {
  const [tab, setTab] = useState('list');
  const [view, setView] = useState({ name: 'list' });
  const list = () => setView({ name: 'list' });
  return (
    <div className="space-y-6">
      <AttendanceTabs value={tab} onChange={setTab} tabs={[{ key: 'list', label: 'Examinations' }, { key: 'grading', label: 'Grading' }, { key: 'legacy', label: 'Earlier exam records' }]} />
      {tab === 'legacy' ? <LegacyExams /> : (
        <>
          <PageHeader title="Examination Management" subtitle="Set up examinations, review papers, verify marks and publish results" />
          {tab === 'grading' && <Grading />}
          {tab === 'list' && view.name === 'list' && <List onCreate={() => setView({ name: 'new' })} onOpen={(id) => setView({ name: 'detail', id })} />}
          {tab === 'list' && view.name === 'new' && <ExamWizard onCancel={list} onDone={(id) => setView({ name: 'detail', id })} />}
          {tab === 'list' && view.name === 'detail' && <ExamDetail examId={view.id} onBack={list} />}
        </>
      )}
    </div>
  );
};

export default AdminExaminations;
