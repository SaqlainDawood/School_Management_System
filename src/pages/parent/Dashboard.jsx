import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import api from '../../utils/api';

const card = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5';
const COLORS = ['#4f46e5', '#f59e0b', '#e11d48', '#0d9488'];
const money = (n) => `Rs ${Number(n || 0).toLocaleString()}`;
const sum = (list, pick) => list.reduce((t, x) => t + pick(x), 0);

const Donut = ({ title, data, empty }) => (
  <section className={card}>
    <h2 className="font-semibold mb-2">{title}</h2>
    {data.some((d) => d.value > 0) ? (
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
            {data.map((d, i) => <Cell key={d.name} fill={COLORS[i]} />)}
          </Pie>
          <Tooltip /><Legend />
        </PieChart>
      </ResponsiveContainer>
    ) : <p className="text-sm text-slate-500 py-10 text-center">{empty}</p>}
  </section>
);

const ParentDashboard = () => {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/parents/dashboard')
      .then((res) => setData(res.data.dashboard))
      .catch((e) => setError(e.response?.data?.message || 'Could not load the dashboard. Refresh to try again.'));
  }, []);

  if (error) return <p className={card}>{error}</p>;
  if (!data) return <Loader />;
  if (!data.childrenStats.length) {
    return <EmptyState title="No linked children" description="Please contact the school administration." />;
  }

  const list = data.childrenStats.filter((c) => selected === 'all' || c.child._id === selected);
  const att = (key) => sum(list, (c) => c.attendance[key]);
  const fee = (key) => sum(list, (c) => c.fees[key]);
  const days = att('totalDays');
  const results = list.flatMap((c) => c.results);
  const marks = sum(results, (r) => r.totalMarks || 0);
  const subjects = results.slice(0, 12).map((r) => ({
    name: r.subjectId?.name || r.subjectName || 'Subject',
    percentage: r.percentage ?? Math.round((r.obtainedMarks / r.totalMarks) * 100),
  }));
  const stats = [
    ['Children', list.length],
    ['Attendance', days ? `${(((att('presentDays') + att('lateDays')) / days) * 100).toFixed(1)}%` : 'No records'],
    ['Academic performance', marks ? `${((sum(results, (r) => r.obtainedMarks || 0) / marks) * 100).toFixed(1)}%` : 'No results'],
    ['Total fees', money(fee('totalFees'))],
    ['Paid', money(fee('paidFees'))],
    ['Outstanding', money(fee('pendingFees'))],
  ];

  return (
    <div className="space-y-5">
      <PageHeader title={`Welcome back, ${data.parent.user?.name || JSON.parse(localStorage.getItem('user') || '{}').name || 'Parent'}`} subtitle={`Parent ID: ${data.parent.parentId || 'not assigned yet'}`} />
      <div className="flex flex-wrap gap-2">
        {[{ _id: 'all', label: 'All children' }, ...data.childrenStats.map(({ child }) => ({ _id: child._id, label: `${child.user?.name} (${child.class?.name || 'No class'})` }))].map((o) => (
          <button key={o._id} type="button" aria-pressed={selected === o._id} onClick={() => setSelected(o._id)} className={`rounded-full px-4 py-2 text-sm border ${selected === o._id ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300 dark:border-slate-700'}`}>{o.label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(([label, value]) => (
          <div key={label} className={card}><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold mt-1">{value}</p></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Donut title="Attendance records" empty="No attendance has been marked yet." data={[{ name: 'Present', value: att('presentDays') }, { name: 'Late', value: att('lateDays') }, { name: 'Absent', value: att('absentDays') }, { name: 'Leave', value: att('leaveDays') }]} />
        <Donut title="Fees" empty="No fee records yet." data={[{ name: 'Paid', value: fee('paidFees') }, { name: 'Outstanding', value: fee('pendingFees') }]} />
      </div>
      <section className={card}>
        <h2 className="font-semibold mb-2">Latest subject results</h2>
        {subjects.length ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={subjects}><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Bar dataKey="percentage" fill="#4f46e5" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        ) : <p className="text-sm text-slate-500 py-10 text-center">No published results yet.</p>}
      </section>
    </div>
  );
};

export default ParentDashboard;
