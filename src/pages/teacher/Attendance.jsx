import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import ErrorState from '../../components/common/ErrorState';
import AttendanceMarking from '../../components/attendance/AttendanceMarking';
import useAssignments from '../../components/attendance/useAssignments';

const TeacherAttendance = () => {
  const { assignments, periods, loading, error, reload } = useAssignments('teacher');
  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" subtitle="Choose your class, subject and lecture, then mark students"
        breadcrumbs={[{ label: 'Dashboard', path: '/teacher/dashboard' }, { label: 'Attendance' }]} />
      {loading ? <div className="card h-40 animate-pulse" aria-busy="true" />
        : error ? <ErrorState title="Unable to load your classes" message={error} onRetry={reload} />
        : <AttendanceMarking assignments={assignments} periods={periods} requireTimetable />}
    </div>
  );
};

export default TeacherAttendance;
