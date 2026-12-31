import React, { useRef, useState } from 'react';
import { FiCheckSquare, FiBarChart2 } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import ErrorState from '../../components/common/ErrorState';
import AttendanceTabs from '../../components/attendance/AttendanceTabs';
import AttendanceMarking from '../../components/attendance/AttendanceMarking';
import ClassOverview from '../../components/attendance/ClassOverview';
import useAssignments from '../../components/attendance/useAssignments';
import { Skeleton } from '../../components/attendance/fields';

const TeacherAttendance = () => {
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
        title="Attendance"
        subtitle="Take attendance for your own classes, subjects and lectures"
        breadcrumbs={[{ label: 'Dashboard', to: '/teacher/dashboard' }, { label: 'Attendance' }]}
      />
      <AttendanceTabs
        value={tab} onChange={setTab}
        tabs={[{ key: 'mark', label: 'Mark Attendance', icon: FiCheckSquare }, { key: 'records', label: 'My Records', icon: FiBarChart2 }]}
      />
      {loading ? (
        <Skeleton />
      ) : error ? (
        <ErrorState title="Unable to load your classes" message={error} onRetry={reload} />
      ) : (
        <>
          {/* Kept mounted so unsaved marks survive a look at the records */}
          <div className={tab === 'mark' ? '' : 'hidden'}>
            <AttendanceMarking key={initial?.nonce || 'new'} assignments={assignments} today={today} initial={initial} dirtyRef={dirtyRef} />
          </div>
          {tab === 'records' && <ClassOverview assignments={assignments} onOpen={openSession} />}
        </>
      )}
    </div>
  );
};

export default TeacherAttendance;
