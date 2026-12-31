import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import ChildRecords from '../../components/common/ChildRecords';
import { card, Stat, Progress } from '../../components/parent/ParentUI';

const LABELS = { present: 'Present', late: 'Late', absent: 'Absent', excused: 'Leave', holiday: 'Holiday' };

const View = ({ rows }) => {
  const [month, setMonth] = useState('');
  const [status, setStatus] = useState('');
  const inMonth = rows.filter((r) => !month || r.date.slice(0, 7) === month);
  const counted = inMonth.filter((r) => r.status !== 'holiday');
  const count = (s) => inMonth.filter((r) => r.status === s).length;
  const rate = counted.length ? `${(((count('present') + count('late')) / counted.length) * 100).toFixed(1)}%` : 'No records';
  const months = Object.values(rows.reduce((map, r) => {
    const key = r.date.slice(0, 7);
    map[key] = map[key] || { month: key, Present: 0, Late: 0, Absent: 0, Leave: 0 };
    if (r.status !== 'holiday') map[key][LABELS[r.status]] += 1;
    return map;
  }, {})).sort((a, b) => a.month.localeCompare(b.month));
  const table = inMonth.filter((r) => !status || r.status === status);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <input type="month" aria-label="Month" className={card} value={month} onChange={(e) => setMonth(e.target.value)} />
        <select aria-label="Status" className={card} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[['Attendance', rate], ['Present', count('present')], ['Late', count('late')], ['Absent', count('absent')], ['Leave', count('excused')]].map(([l, v]) => <Stat key={l} label={l} value={v} />)}
      </div>
      {counted.length > 0 && <Progress label="Attendance rate" percent={((count('present') + count('late')) / counted.length) * 100} />}
      {!!months.length && (
        <section className={card}>
          <h2 className="font-semibold mb-2">Monthly attendance</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={months}><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Legend />
              <Bar dataKey="Present" stackId="a" fill="#4f46e5" /><Bar dataKey="Late" stackId="a" fill="#f59e0b" />
              <Bar dataKey="Absent" stackId="a" fill="#e11d48" /><Bar dataKey="Leave" stackId="a" fill="#0d9488" />
            </BarChart>
          </ResponsiveContainer>
        </section>
      )}
      <section className={`${card} overflow-x-auto`}>
        {table.length ? (
          <table className="w-full text-sm text-left">
            <thead><tr>{['Date', 'Subject', 'Status', 'Remarks'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
            <tbody>
              {table.map((r) => (
                <tr key={r._id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="p-2">{new Date(r.date).toLocaleDateString()}</td><td className="p-2">{r.subject?.name || 'Not specified'}</td>
                  <td className="p-2">{LABELS[r.status]}</td><td className="p-2">{r.reason || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No attendance records for this selection.</p>}
      </section>
    </>
  );
};

const Attendance = () => (
  <ChildRecords title="Attendance" type="attendance" field="attendance">{(rows) => <View rows={rows} />}</ChildRecords>
);

export default Attendance;
