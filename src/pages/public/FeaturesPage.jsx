import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiUserCheck,
  FiCheckCircle,
  FiClock,
  FiAward,
  FiFileText,
  FiDollarSign,
  FiLayers,
  FiBookOpen,
  FiTruck,
  FiBell,
  FiBarChart2,
  FiShield,
  FiArrowRight,
  FiBook,
} from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';

const CATEGORIES = [
  { id: 'all', label: 'All Modules' },
  { id: 'academics', label: 'Academics & Exams' },
  { id: 'operations', label: 'Operations & Finance' },
  { id: 'portals', label: 'Portals & Governance' },
];

const MODULES = [
  {
    title: 'Student Management',
    category: 'academics',
    icon: FiUsers,
    desc: 'Maintain student enrollment profiles, roll numbers, class/section assignments, guardian contacts, and status tracking.',
  },
  {
    title: 'Teacher Management',
    category: 'academics',
    icon: FiUserCheck,
    desc: 'Manage faculty records, qualifications, specializations, departments, and assigned teaching cohorts.',
  },
  {
    title: 'Class & Section Management',
    category: 'academics',
    icon: FiLayers,
    desc: 'Organize academic classes, sections, room capacities, assigned subjects, and class teacher designations.',
  },
  {
    title: 'Subject & Curriculum Registry',
    category: 'academics',
    icon: FiBookOpen,
    desc: 'Define core, elective, lab, and practical subjects with credit hours and faculty leads.',
  },
  {
    title: 'Attendance Management',
    category: 'academics',
    icon: FiCheckCircle,
    desc: 'Record daily student attendance by class and date, accessible to admins, teachers, coordinators, parents, and students.',
  },
  {
    title: 'Timetable Management',
    category: 'academics',
    icon: FiClock,
    desc: 'Build day-grouped lecture schedules with period numbers, timings, rooms, subjects, and assigned teachers.',
  },
  {
    title: 'Examination & Date Sheets',
    category: 'academics',
    icon: FiAward,
    desc: 'Schedule midterm and final assessments, configure total/passing marks, publish exams, and manage date sheets.',
  },
  {
    title: 'Results & Grading',
    category: 'academics',
    icon: FiFileText,
    desc: 'Enter and publish student exam marks and grades with role-appropriate visibility for teachers, students, and parents.',
  },
  {
    title: 'Fee & Finance Management',
    category: 'operations',
    icon: FiDollarSign,
    desc: 'Manage school fee records, track payment statuses, and generate printable PDF fee vouchers.',
  },
  {
    title: 'Library Management',
    category: 'operations',
    icon: FiBook,
    desc: 'Track school library book catalogs, availability, and lending records from the admin console.',
  },
  {
    title: 'Transport Management',
    category: 'operations',
    icon: FiTruck,
    desc: 'Oversee school transit vehicles, driver credentials, route assignments, capacity occupancy, and passenger rosters.',
  },
  {
    title: 'Notices & Announcements',
    category: 'operations',
    icon: FiBell,
    desc: 'Publish campus-wide notices and updates for staff, students, and families.',
  },
  {
    title: 'Reports & Analytics',
    category: 'portals',
    icon: FiBarChart2,
    desc: 'Review institutional enrollment, attendance, fee, and academic performance reports.',
  },
  {
    title: 'Role-Based Access Control',
    category: 'portals',
    icon: FiShield,
    desc: 'Protected routes and JWT-authenticated portals tailored for 7 distinct institutional roles.',
  },
];

const FeaturesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const visibleModules =
    selectedCategory === 'all'
      ? MODULES
      : MODULES.filter((m) => m.category === selectedCategory);

  return (
    <>
      <PublicSeo
        title="Features & Modules"
        description="Explore all implemented modules in EduManage: Student, Teacher, Attendance, Timetable, Exams, Results, Fee Vouchers, Transport, Library, and Role Portals."
      />

      <section className="py-16 lg:py-20 bg-gradient-to-b from-[#070E1F] to-[#0F2147] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            Platform Capabilities
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Comprehensive Modules for Modern School Operations
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every feature showcased here corresponds directly to an implemented module inside the EduManage School Management System.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#0F172A] dark:bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#111C33] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.title}
                  className="p-6 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-6">
            <Link
              to="/request-demo"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5] shadow-md hover:opacity-95 transition-opacity"
            >
              <span>Schedule a Live Platform Walkthrough</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default FeaturesPage;
