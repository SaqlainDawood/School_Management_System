import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import StudentSchedule from '../../components/dashboard/StudentSchedule';

const StudentTimetable = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Class Timetable"
        subtitle="Your class's daily lessons, assigned subjects, faculty, timings, and weekly timetable"
        breadcrumbs={[
          { label: 'Student', to: '/student/dashboard' },
          { label: 'My Timetable' },
        ]}
      />

      <StudentSchedule showWeeklyGridDefault />
    </div>
  );
};

export default StudentTimetable;
