import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { card, Hero, Stat, Empty as EmptyState } from '../../components/parent/ParentUI';
import Loader from '../../components/common/Loader';
import api from '../../utils/api';

const COLORS = ['#4f46e5', '#f59e0b', '#e11d48', '#0d9488'];
const money = (n) => `Rs ${Number(n || 0).toLocaleString()}`;
const sum = (list, pick) => list.reduce((t, x) => t + pick(x), 0);

const GRID = { strokeDasharray: '4 4', vertical: false, stroke: '#94a3b833' };
const TIP = { borderRadius: 12, border: 'none', boxShadow: '0 10px 30px -10px rgba(15,23,42,.35)', color: '#0f172a' };

// Ring gauge: stays grey with a dash until there is real data
const Gauge = ({ label, percent, color, note }) => (
  <section className={`${card} flex flex-col items-center text-center`}>
    <h2 className="font-semibold self-start">{label}</h2>
    <svg viewBox="0 0 120 120" className="w-40 h-40 my-3" role="img" aria-label={`${label}: ${percent === null ? 'no data' : `${percent.toFixed(1)}%`}`}>
      <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" className="stroke-slate-100 dark:stroke-slate-800" />
      {percent > 0 && <circle cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.min(percent, 100)} 100`} transform="rotate(-90 60 60)" />}
      <text x="60" y="67" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="21" fontWeight="700">{percent === null ? '—' : `${percent.toFixed(0)}%`}</text>
    </svg>
    <p className="text-sm text-slate-500">{note}</p>
  </section>
);

const Chart = ({ title, hint, ready, empty, children }) => (
  <section className={card}>
    <h2 className="font-semibold">{title}</h2>
    <p className="text-sm text-slate-500 mb-4">{hint}</p>
    {ready ? (
      <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>
    ) : (
      <div className="h-[260px] grid place-items-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-[linear-gradient(to_bottom,transparent_51px,rgba(148,163,184,.15)_52px)] bg-[length:100%_52px]">
        <p className="text-sm text-slate-500 px-6 text-center">{empty}</p>
      </div>
    )}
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

  const [attendanceRows, setAttendanceRows] = useState([]);

  useEffect(() => {
    if (!data) return undefined;
    let current = true;
    const ids = data.childrenStats.map((c) => c.child._id).filter((id) => selected === 'all' || id === selected);
    setAttendanceRows([]);
    Promise.all(ids.map((id) => api.get(`/api/parents/child/${id}/attendance`)))
      .then((all) => current && setAttendanceRows(all.flatMap((res) => res.data.attendance)))
      .catch(() => current && setAttendanceRows([]));
    return () => { current = false; };
  }, [data, selected]);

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
  const months = Object.values(attendanceRows.filter((r) => r.status !== 'holiday').reduce((map, r) => {
    const key = r.date.slice(0, 7);
    map[key] = map[key] || { month: key, attended: 0, total: 0 };
    map[key].total += 1;
    if (r.status === 'present' || r.status === 'late') map[key].attended += 1;
    return map;
  }, {}))
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({ month: m.month, rate: Number(((m.attended / m.total) * 100).toFixed(1)) }));
  const attendanceRate = days ? ((att('presentDays') + att('lateDays')) / days) * 100 : null;
  const academicRate = marks ? (sum(results, (r) => r.obtainedMarks || 0) / marks) * 100 : null;
  const feeRate = fee('totalFees') > 0 ? (fee('paidFees') / fee('totalFees')) * 100 : null;
  const breakdown = [['Present', 'presentDays'], ['Late', 'lateDays'], ['Absent', 'absentDays'], ['Leave', 'leaveDays']].map(([name, key]) => ({ name, value: att(key) }));
  const feeSplit = [{ name: 'Paid', value: fee('paidFees') }, { name: 'Outstanding', value: fee('pendingFees') }];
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
      <Hero title={`Welcome back, ${data.parent.user?.name || JSON.parse(localStorage.getItem('user') || '{}').name || 'Parent'}`} subtitle={`Parent ID: ${data.parent.parentId || 'not assigned yet'}`} />
      <div className="flex flex-wrap gap-2">
        {[{ _id: 'all', label: 'All children' }, ...data.childrenStats.map(({ child }) => ({ _id: child._id, label: `${child.user?.name} (${child.class?.name || 'No class'})` }))].map((o) => (
          <button key={o._id} type="button" aria-pressed={selected === o._id} onClick={() => setSelected(o._id)} className={`rounded-full px-4 py-2 text-sm border ${selected === o._id ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300 dark:border-slate-700'}`}>{o.label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(([label, value]) => <Stat key={label} label={label} value={value} />)}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <Gauge label="Attendance" percent={attendanceRate} color="#10b981" note={days ? `${att('presentDays') + att('lateDays')} of ${days} records attended` : 'Waiting for attendance'} />
        <Gauge label="Academic score" percent={academicRate} color="#8b5cf6" note={marks ? `${sum(results, (r) => r.obtainedMarks || 0)} of ${marks} marks` : 'Waiting for published results'} />
        <Gauge label="Fees paid" percent={feeRate} color="#4f46e5" note={feeRate === null ? 'No fee records yet' : `${money(fee('paidFees'))} of ${money(fee('totalFees'))}`} />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Chart title="Monthly attendance" hint="Percentage attended each month" ready={months.length > 0} empty="The monthly trend appears once attendance is marked.">
          <AreaChart data={months}>
            <defs><linearGradient id="att" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.45} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid {...GRID} /><XAxis dataKey="month" tickLine={false} axisLine={false} /><YAxis domain={[0, 100]} unit="%" tickLine={false} axisLine={false} /><Tooltip contentStyle={TIP} />
            <Area type="monotone" dataKey="rate" name="Attendance %" stroke="#10b981" strokeWidth={3} fill="url(#att)" dot={{ r: 4 }} />
          </AreaChart>
        </Chart>
        <Chart title="Subject performance" hint="Latest published results" ready={subjects.length > 0} empty="Subject bars appear once results are published.">
          <BarChart data={subjects}>
            <CartesianGrid {...GRID} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis domain={[0, 100]} unit="%" tickLine={false} axisLine={false} /><Tooltip contentStyle={TIP} />
            <Bar dataKey="percentage" name="Score %" fill="#8b5cf6" radius={[8, 8, 0, 0]} maxBarSize={44} />
          </BarChart>
        </Chart>
        <Chart title="Attendance breakdown" hint="Present, late, absent and leave" ready={days > 0} empty="No attendance has been marked yet.">
          <PieChart>
            <Pie data={breakdown} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3} cornerRadius={6}>
              {breakdown.map((d, i) => <Cell key={d.name} fill={['#10b981', '#f59e0b', '#e11d48', '#0ea5e9'][i]} />)}
            </Pie>
            <Tooltip contentStyle={TIP} /><Legend />
          </PieChart>
        </Chart>
        <Chart title="Fee overview" hint="Paid and outstanding amounts" ready={feeSplit.some((d) => d.value > 0)} empty="No fee records yet.">
          <PieChart>
            <Pie data={feeSplit} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3} cornerRadius={6}>
              {feeSplit.map((d, i) => <Cell key={d.name} fill={COLORS[i]} />)}
            </Pie>
            <Tooltip contentStyle={TIP} formatter={money} /><Legend />
          </PieChart>
        </Chart>
      </div>
    </div>
  );
};

export default ParentDashboard;
