import React from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import StudentAttendanceView from '../../components/attendance/StudentAttendanceView';

const StudentAttendance = () => {
  // The open subject lives in the URL, so the browser's Back button works
  const [params, setParams] = useSearchParams();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attendance"
        subtitle="Attendance for each of your subjects"
        breadcrumbs={[{ label: 'Dashboard', to: '/student/dashboard' }, { label: 'Attendance' }]}
      />
      <StudentAttendanceView
        subjectId={params.get('subject') || ''}
        onSelectSubject={(id) => setParams(id ? { subject: id } : {})}
      />
    </div>
  );
};

export default StudentAttendance;
