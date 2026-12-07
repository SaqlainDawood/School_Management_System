import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import TeacherSchedule from '../../components/dashboard/TeacherSchedule';

const TeacherTimetable = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Teaching Timetable"
        subtitle="Your assigned daily lectures, periods, subjects, classes, and weekly schedule"
        breadcrumbs={[
          { label: 'Teacher', path: '/teacher/dashboard' },
          { label: 'My Timetable' },
        ]}
      />

      <TeacherSchedule showWeeklyGridDefault />
    </div>
  );
};

export default TeacherTimetable;
