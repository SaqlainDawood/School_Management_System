import React, { useRef, useState, useEffect } from 'react';
import { FiCheckSquare, FiBarChart2, FiUser, FiSearch } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import ErrorState from '../../components/common/ErrorState';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import AttendanceMarking from '../../components/attendance/AttendanceMarking';
import ClassOverview from '../../components/attendance/ClassOverview';
import StudentAttendanceView from '../../components/attendance/StudentAttendanceView';
import useAssignments from '../../components/attendance/useAssignments';
import { inputClass, Skeleton } from '../../components/attendance/fields';
import api from '../../utils/api';

const StudentRecords = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [student, setStudent] = useState(null);
  const [subjectId, setSubjectId] = useState('');

  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) { setResults(null); return undefined; }
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/api/attendance/students', { params: { q } });
        if (!ignore) setResults(res.data.students || []);
      } catch {
        if (!ignore) setResults([]);
      }
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="card p-5 max-w-xl">
        <label htmlFor="stu-search" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">Find a student</label>
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input id="stu-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, student ID or roll number" className={`${inputClass} pl-9`} />
        </div>
        {results && results.length === 0 && <p className="mt-2 text-xs text-slate-500">No matching students.</p>}
        {results?.length > 0 && (
          <ul className="mt-2 rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {results.map((s) => (
              <li key={s._id}>
                <button type="button" onClick={() => { setStudent(s); setSubjectId(''); setQuery(''); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <span className="font-medium text-slate-900 dark:text-slate-100">{s.name}</span>
                  <span className="ml-2 text-xs text-slate-500">{[s.studentId, `Roll ${s.rollNumber}`, s.className].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {student ? (
        <StudentAttendanceView key={student._id} studentId={student._id} subjectId={subjectId} onSelectSubject={setSubjectId} />
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">Search and select a student to see their subject-wise attendance.</p>
      )}
    </div>
  );
};

const AdminAttendance = () => {
  const [tab, setTab] = useState('mark');
  const [initial, setInitial] = useState(null);
  const dirtyRef = useRef(false);
  const openSession = (session) => {
    if (dirtyRef.current && !window.confirm('Discard the unsaved attendance changes?')) return;
    dirtyRef.current = false;
    setInitial({ ...session, nonce: Date.now() });
    setTab('mark');
  };
  const { assignments, today, loading, error, reload } = useAssignments();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Mark, review and correct attendance by class, subject and lecture"
        breadcrumbs={[{ label: 'Dashboard', to: '/admin/dashboard' }, { label: 'Attendance' }]}
      />
      <AttendanceTabs
        value={tab} onChange={setTab}
        tabs={[
          { key: 'mark', label: 'Mark Attendance', icon: FiCheckSquare },
          { key: 'overview', label: 'Class Overview', icon: FiBarChart2 },
          { key: 'student', label: 'Student Records', icon: FiUser },
        ]}
      />
      {tab === 'student' && <StudentRecords />}
      {loading ? (
        tab !== 'student' && <Skeleton />
      ) : error ? (
        tab !== 'student' && <ErrorState title="Unable to load classes" message={error} onRetry={reload} />
      ) : (
        <>
          <div className={tab === 'mark' ? '' : 'hidden'}>
            <AttendanceMarking key={initial?.nonce || 'new'} assignments={assignments} today={today} initial={initial} dirtyRef={dirtyRef} />
          </div>
          {tab === 'overview' && <ClassOverview assignments={assignments} teacherFilter onOpen={openSession} />}
        </>
      )}
    </div>
  );
};

export default AdminAttendance;
