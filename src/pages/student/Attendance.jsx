import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import SemesterAttendance from '../../components/attendance/SemesterAttendance';

const StudentAttendance = () => (
  <div className="space-y-6">
    <PageHeader
      title="My Attendance"
      subtitle="Semester-wise attendance for each of your courses"
      breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Attendance' }]}
    />
    <SemesterAttendance />
  </div>
);

export default StudentAttendance;
