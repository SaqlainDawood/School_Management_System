import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';

const card = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5';
const percent = (rows) => {
  const total = rows.reduce((t, r) => t + (r.totalMarks || 0), 0);
  return total ? Number(((rows.reduce((t, r) => t + (r.obtainedMarks || 0), 0) / total) * 100).toFixed(1)) : 0;
};
const subject = (r) => r.subjectId?.name || r.subjectName || 'Subject';

const Results = () => {
  const [children, setChildren] = useState(null);
  const [childId, setChildId] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/parents/dashboard')
      .then((res) => {
        const list = res.data.dashboard.childrenStats.map((c) => c.child);
        setChildren(list);
        setChildId(list[0]?._id || '');
      })
      .catch(() => setError('Could not load your children. Refresh to try again.'));
  }, []);

  useEffect(() => {
    if (!childId) return undefined;
    let current = true;
    setResults(null);
    setError('');
    api.get(`/api/parents/child/${childId}/results`)
      .then((res) => current && setResults(res.data.results))
      .catch(() => current && setError('Could not load results. Refresh to try again.'));
    return () => { current = false; };
  }, [childId]);

  if (error) return <p className={card}>{error}</p>;
  if (!children) return <Loader />;
  if (!children.length) return <EmptyState title="No linked children" description="Please contact the school administration." />;

  const exams = (results || []).reduce((map, r) => {
    const key = r.examId || r.examName || 'Other results';
    (map[key] = map[key] || []).push(r);
    return map;
  }, {});

  return (
    <div className="space-y-5">
      <PageHeader title="Academic Results" subtitle="Published results only" />
      <select aria-label="Child" className={card} value={childId} onChange={(e) => setChildId(e.target.value)}>
        {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.class?.name || 'No class'})</option>)}
      </select>
      {!results && <Loader />}
      {results && !results.length && <EmptyState title="No published results" description="Results appear here after the school publishes them." />}
      {Object.entries(exams).map(([key, rows]) => (
        <section key={key} className={card}>
          <div className="flex flex-wrap justify-between gap-2 mb-3">
            <h2 className="font-semibold">{rows[0].examName || 'Examination'}{rows[0].examDate && `, ${new Date(rows[0].examDate).toLocaleDateString()}`}</h2>
            <p className="font-semibold">Overall {percent(rows)}%</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={rows.map((r) => ({ name: subject(r), percentage: percent([r]) }))}>
              <XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Bar dataKey="percentage" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead><tr>{['Subject', 'Obtained', 'Total', 'Percentage', 'Grade', 'Status'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="p-2">{subject(r)}</td><td className="p-2">{r.obtainedMarks}</td><td className="p-2">{r.totalMarks}</td>
                    <td className="p-2">{percent([r])}%</td><td className="p-2">{r.grade || 'Not graded'}</td><td className="p-2 capitalize">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
};

export default Results;
