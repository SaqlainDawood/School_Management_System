import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiUsers,
  FiCheckCircle,
  FiAward,
  FiDollarSign,
  FiLayers,
  FiBarChart2,
  FiBell,
  FiShield,
  FiBookOpen,
  FiGrid,
  FiSliders,
  FiMonitor,
} from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import {
  HeroDashboardMockup,
  InteractiveDashboardShowcase,
} from '../../components/public/DashboardPreview';
import FaqAccordion from '../../components/public/FaqAccordion';
import TestimonialsSection from '../../components/public/TestimonialsSection';

const WHY_CHOOSE_ITEMS = [
  {
    title: 'All-in-One School Management',
    desc: 'Unifies students, faculty, attendance, timetables, exams, grading, fee vouchers, library, and transport.',
    icon: FiGrid,
  },
  {
    title: 'Easy-to-Use Interfaces',
    desc: 'Clean, structured workflows designed for daily administrative and classroom tasks.',
    icon: FiMonitor,
  },
  {
    title: 'Reduced Administrative Workload',
    desc: 'Streamlines fee voucher generation, attendance registers, and result publishing.',
    icon: FiSliders,
  },
  {
    title: 'Centralized Information',
    desc: 'Keeps academic records, class rosters, and announcements organized in one system.',
    icon: FiLayers,
  },
  {
    title: 'Secure Access Controls',
    desc: 'Role-based portal access keeps each user focused on their authorized modules.',
    icon: FiShield,
  },
  {
    title: 'Responsive Experience',
    desc: 'Adapts smoothly across mobile phones, tablets, laptops, and desktop screens.',
    icon: FiCheckCircle,
  },
  {
    title: 'Improved Organization',
    desc: 'Structured directories for classes, subjects, date sheets, and vehicle routes.',
    icon: FiBookOpen,
  },
  {
    title: 'Efficient Academic Operations',
    desc: 'Connects teaching staff, students, and parents around shared academic schedules.',
    icon: FiBarChart2,
  },
];

const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Request a Demo',
    desc: 'Share your school profile and operational goals so our team can walk you through the platform.',
  },
  {
    step: '02',
    title: 'Configure Your School',
    desc: 'Set up your school institution profile, academic year settings, and administrative preferences.',
  },
  {
    step: '03',
    title: 'Set Up Users and Classes',
    desc: 'Create classes, sections, and subjects, then enroll students, teachers, parents, and staff.',
  },
  {
    step: '04',
    title: 'Start Managing Your School',
    desc: 'Run daily attendance, publish timetables, schedule exams, issue fee vouchers, and track progress.',
  },
];

const ROLE_SOLUTIONS = [
  {
    role: 'School Administrators',
    badge: 'Admin Portal',
    summary: 'Centralized administration, monitoring, reporting, and daily school operations.',
    points: [
      'Student & faculty directory management',
      'Class, section, and subject assignments',
      'Fee management with printable PDF vouchers',
      'Timetable, transport, library, and notice board control',
    ],
  },
  {
    role: 'Teachers',
    badge: 'Teacher Portal',
    summary: 'Class management, attendance, timetables, academic activities, and student performance.',
    points: [
      'View assigned classes and student rosters',
      'Mark daily attendance by class and date',
      'Create and manage coursework assignments',
      'Enter assessment marks and review results',
    ],
  },
  {
    role: 'Students',
    badge: 'Student Portal',
    summary: 'Academic information, schedules, results, and available learning-related features.',
    points: [
      'Track personal attendance records and history',
      'Access weekly class timetables and room schedules',
      'View coursework assignments and exam results',
      'Review fee records and download vouchers',
    ],
  },
  {
    role: 'Parents',
    badge: 'Parent Portal',
    summary: 'Student progress, attendance, announcements, and available fee information.',
    points: [
      'Monitor linked children profiles in one place',
      'Stay updated on daily attendance records',
      'Review published exam results and grades',
      'Check fee statuses and school announcements',
    ],
  },
];

const HomePage = () => {
  return (
    <>
      <PublicSeo
        title="Transform the Way Your School Operates"
        description="Manage your school's academic and administrative operations through one powerful, unified platform."
      />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#070E1F] via-[#0B1733] to-[#0F2147] text-white pt-16 pb-20 lg:pt-24 lg:pb-28">
        {/* Subtle Background Grid & Ambient Glow */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-indigo-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[420px] h-[420px] bg-blue-600/15 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Unified School Management Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                Transform the Way Your School Operates
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Manage your school&apos;s academic and administrative operations through one powerful, unified platform.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/request-demo"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:from-[#1D4ED8] hover:to-[#4338CA] shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.98]"
                >
                  <span>Request a Demo</span>
                  <FiArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/features"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-sm transition-all"
                >
                  <span>Explore Features</span>
                </Link>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg text-xs">
                <div>
                  <span className="block font-bold text-white text-sm">7 Portals</span>
                  <span className="text-slate-400">Role-Based Access</span>
                </div>
                <div>
                  <span className="block font-bold text-white text-sm">Unified Core</span>
                  <span className="text-slate-400">Academics & Finance</span>
                </div>
                <div>
                  <span className="block font-bold text-white text-sm">Responsive</span>
                  <span className="text-slate-400">Desktop & Mobile</span>
                </div>
              </div>
            </div>

            {/* Hero Dashboard Preview */}
            <div className="lg:col-span-6">
              <HeroDashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Overview */}
      <section className="py-16 lg:py-20 bg-white dark:bg-[#070D19] border-b border-slate-100 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Platform Overview
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                One Organized System for Every School Department
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                EduManage replaces disconnected spreadsheets and manual registers with a unified digital workspace. From student admissions and faculty coordination to attendance, timetables, examinations, and fee vouchers, every core workflow lives in one place.
              </p>
              <p>
                Dedicated portals ensure administrators, teachers, students, parents, academic coordinators, and examination controllers see only the tools and records relevant to their responsibilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Powerful Features Section (Asymmetric Bento Layout) */}
      <section className="py-20 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Implemented Capabilities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                Built Around Real School Workflows
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
                Every module below is actively implemented in EduManage to support day-to-day school operations.
              </p>
            </div>
            <Link
              to="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              <span>View all modules</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Wide Feature 1 */}
            <div className="md:col-span-3 p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                  <FiUsers className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Student & Faculty Directories
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  Maintain structured student enrollment profiles, guardian contacts, roll numbers, and faculty qualifications with quick search, filtering, and profile views.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  Student Management
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  Teacher Management
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  Class & Section Cohorts
                </span>
              </div>
            </div>

            {/* Wide Feature 2 */}
            <div className="md:col-span-3 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white border border-blue-900/50 shadow-md flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-white/10 text-blue-200 flex items-center justify-center mb-4">
                  <FiAward className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Examinations, Date Sheets & Grading
                </h3>
                <p className="text-sm text-blue-100/90 mt-2 leading-relaxed">
                  Schedule midterm and final examinations, configure passing criteria, publish date sheets, and record verified results visible across Teacher, Student, and Parent portals.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-white/10 text-blue-100 font-medium">
                  Exam Registry
                </span>
                <span className="px-2.5 py-1 rounded-md bg-white/10 text-blue-100 font-medium">
                  Results & Grading
                </span>
                <span className="px-2.5 py-1 rounded-md bg-white/10 text-blue-100 font-medium">
                  Date Sheets
                </span>
              </div>
            </div>

            {/* Compact Features Row */}
            <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3.5">
                <FiCheckCircle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Attendance & Timetables
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                Daily attendance tracking by class and date paired with structured weekly lecture schedules.
              </p>
            </div>

            <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3.5">
                <FiDollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Fee & Voucher Management
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                Create fee records, monitor payment statuses, and generate printable PDF fee vouchers.
              </p>
            </div>

            <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3.5">
                <FiBell className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Notices, Library & Transport
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                Publish campus notices, organize library book inventories, and manage transit fleet routes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Dashboard Showcase */}
      <section className="py-20 bg-white dark:bg-[#070D19]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Interactive Interface Preview
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Explore Every Portal and Module
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
              Switch between interfaces using demonstration data to see how EduManage organizes workflows across your school.
            </p>
          </div>

          <InteractiveDashboardShowcase />
        </div>
      </section>

      {/* 5. Solutions by User Role */}
      <section className="py-20 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200/70 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Solutions by User Role
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                Tailored Portals for Your Entire School Community
              </h2>
            </div>
            <Link
              to="/solutions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              <span>Explore all 7 roles</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ROLE_SOLUTIONS.map((item) => (
              <div
                key={item.role}
                className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {item.role}
                  </h3>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50">
                    {item.badge}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                  {item.summary}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <FiCheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Our Platform */}
      <section className="py-20 bg-white dark:bg-[#070D19]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Why Choose EduManage
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              Designed for Clarity, Control, and Daily Reliability
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-slate-50/70 dark:bg-[#0D1629] border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-600/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. How It Works */}
      <section className="py-20 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200/70 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Onboarding Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ONBOARDING_STEPS.map((s) => (
              <div
                key={s.step}
                className="relative p-6 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <span className="inline-block text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-4">
                  STEP {s.step}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Optional Testimonials (Hidden until genuine testimonials are supplied) */}
      <TestimonialsSection testimonials={[]} />

      {/* 9. FAQ Section */}
      <section className="py-20 bg-white dark:bg-[#070D19] border-t border-slate-200/70 dark:border-slate-800/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* 10. Final Call to Action */}
      <section className="py-20 bg-gradient-to-r from-[#070E1F] via-[#0F2147] to-[#1E3A8A] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Build a Smarter School?
          </h2>
          <p className="text-base sm:text-lg text-blue-100/90 max-w-2xl mx-auto">
            See how EduManage can unify your academic schedules, student records, examinations, and administrative portals.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/request-demo"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#0F172A] bg-white hover:bg-slate-100 shadow-lg transition-all"
            >
              <span>Request a Demo</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 transition-all"
            >
              <span>Contact Our Team</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
