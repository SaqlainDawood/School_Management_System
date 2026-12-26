import React, { useState, useEffect } from 'react';
import { FiCheckSquare, FiBarChart2, FiUser, FiSearch } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import ErrorState from '../../components/common/ErrorState';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import AttendanceMarking from '../../components/attendance/AttendanceMarking';
import ClassOverview from '../../components/attendance/ClassOverview';
import SemesterAttendance from '../../components/attendance/SemesterAttendance';
import useAssignments from '../../components/attendance/useAssignments';
import api from '../../utils/api';

const StudentRecords = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); return undefined; }
    let ignore = false;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/api/students', { params: { search: q, limit: 8 } });
        if (!ignore) setResults(res.data.students || []);
      } catch {
        if (!ignore) setResults([]);
      } finally {
        if (!ignore) setSearching(false);
      }
    }, 300);
    return () => { ignore = true; clearTimeout(t); };
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="card p-5 max-w-xl">
        <label htmlFor="stu-search" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">Find a student</label>
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="stu-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, student ID or roll number"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
          />
        </div>
        {searching && <p className="mt-2 text-xs text-slate-500">Searching…</p>}
        {results.length > 0 && (
          <ul className="mt-2 rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {results.map((s) => (
              <li key={s._id}>
                <button type="button" onClick={() => { setStudent(s); setResults([]); setQuery(''); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <span className="font-medium text-slate-900 dark:text-slate-100">{s.user?.name}</span>
                  <span className="ml-2 text-xs font-mono text-slate-500">{s.studentId}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {student ? (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300">Showing attendance for <strong>{student.user?.name}</strong> ({student.studentId})</p>
          <SemesterAttendance key={student._id} studentId={student._id} />
        </>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">Search and select a student to see their subject-wise attendance.</p>
      )}
    </div>
  );
};

const AdminAttendance = () => {
  const [tab, setTab] = useState('mark');
  const [refreshKey, setRefreshKey] = useState(0);
  const { assignments, periods, loading, error, reload } = useAssignments('admin');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Mark, review and correct attendance by class and subject"
        breadcrumbs={[{ label: 'Dashboard', path: '/admin/dashboard' }, { label: 'Attendance' }]}
      />
      <AttendanceTabs
        value={tab} onChange={setTab}
        tabs={[
          { key: 'mark', label: 'Mark Attendance', icon: FiCheckSquare },
          { key: 'overview', label: 'Class Overview', icon: FiBarChart2 },
          { key: 'student', label: 'Student Records', icon: FiUser },
        ]}
      />
      {tab === 'student' ? (
        <StudentRecords />
      ) : loading ? (
        <div className="card h-40 animate-pulse" aria-busy="true" />
      ) : error ? (
        <ErrorState title="Unable to load classes" message={error} onRetry={reload} />
      ) : tab === 'mark' ? (
        <AttendanceMarking assignments={assignments} periods={periods} onSaved={() => setRefreshKey((k) => k + 1)} />
      ) : (
        <ClassOverview assignments={assignments} refreshKey={refreshKey} />
      )}
    </div>
  );
};

export default AdminAttendance;
