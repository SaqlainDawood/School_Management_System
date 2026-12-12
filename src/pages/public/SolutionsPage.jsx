import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiShield,
  FiUserCheck,
  FiBookOpen,
  FiUsers,
  FiLayers,
  FiAward,
  FiGlobe,
  FiCheckCircle,
  FiArrowRight,
} from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { PORTAL_LOGIN_URL } from '../../config/schoolConfig';

const ROLES = [
  {
    title: 'School Administrators',
    portal: 'Admin Portal',
    icon: FiShield,
    description:
      'Centralized oversight of student admissions, faculty records, academic structure, attendance, examinations, fee vouchers, transport, and campus notices.',
    capabilities: [
      'Student & Teacher directory CRUD with profile views',
      'Classes, sections, subjects, and weekly timetable scheduling',
      'Fee voucher creation and PDF download support',
      'Transport fleet, library, notices, and school settings',
    ],
  },
  {
    title: 'Teachers',
    portal: 'Teacher Portal',
    icon: FiUserCheck,
    description:
      'Focused daily teaching workspace for assigned classes, student rosters, attendance marking, coursework assignments, and grade entry.',
    capabilities: [
      'View assigned class cohorts, subjects, and enrolled students',
      'Mark and review daily class attendance',
      'Create and manage assignments for students',
      'Enter assessment marks and update faculty profile',
    ],
  },
  {
    title: 'Students',
    portal: 'Student Portal',
    icon: FiBookOpen,
    description:
      'Clear personal academic portal giving students direct access to their schedules, attendance, assignments, results, and fee status.',
    capabilities: [
      'Personal academic profile and credential summary',
      'Weekly class timetable and attendance history',
      'Coursework assignments and published exam results',
      'Fee status and voucher access',
    ],
  },
  {
    title: 'Parents & Guardians',
    portal: 'Parent Portal',
    icon: FiUsers,
    description:
      'Keep families informed with unified visibility into linked children’s attendance, exam outcomes, and fee records.',
    capabilities: [
      'View linked children academic profiles',
      'Monitor daily attendance records',
      'Inspect published exam results',
      'Track fee vouchers and payment status',
    ],
  },
  {
    title: 'Academic Coordinators',
    portal: 'Coordinator Portal',
    icon: FiLayers,
    description:
      'Department-level supervision across faculty, attendance consistency, and academic reporting.',
    capabilities: [
      'Department overview and academic coordination',
      'Cross-class attendance monitoring',
      'Operational and academic report views',
    ],
  },
  {
    title: 'Examination Controllers',
    portal: 'Examination Portal',
    icon: FiAward,
    description:
      'Dedicated oversight for examination schedules, date sheets, and institutional result compilation.',
    capabilities: [
      'Inspect scheduled examinations and criteria',
      'Manage examination date sheets',
      'Review published academic results',
    ],
  },
  {
    title: 'Super Administrators',
    portal: 'Super Admin Portal',
    icon: FiGlobe,
    description:
      'Multi-school governance for managing registered institutions, global user accounts, and system-wide analytics.',
    capabilities: [
      'Manage registered school tenants',
      'Global user directory and role oversight',
      'Platform-wide analytics and configuration',
    ],
  },
];

const SolutionsPage = () => {
  return (
    <>
      <PublicSeo
        title="Solutions by Role"
        description="Discover how EduManage serves School Administrators, Teachers, Students, Parents, Academic Coordinators, Examination Controllers, and Super Admins."
      />

      <section className="py-16 lg:py-20 bg-gradient-to-b from-[#070E1F] to-[#0F2147] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            Role-Based Architecture
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Purpose-Built Portals for Every Stakeholder
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            EduManage routes each user directly to their authorized workspace after login, keeping permissions clean and workflows intuitive.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </h2>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {item.portal}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {item.description}
                    </p>

                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {item.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <FiCheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-8 rounded-2xl bg-[#0F172A] text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold">Already have an institutional account?</h3>
              <p className="text-sm text-slate-300 mt-1">
                Sign in with your existing credentials to access your assigned portal immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={PORTAL_LOGIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#0F172A] hover:bg-slate-100 transition-colors"
              >
                Portal Login
              </a>
              <Link
                to="/request-demo"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                <span>Request a Demo</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SolutionsPage;
