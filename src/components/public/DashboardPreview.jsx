import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiUsers,
  FiUserCheck,
  FiCalendar,
  FiClock,
  FiAward,
  FiDollarSign,
  FiBookOpen,
  FiCheckCircle,
  FiLayers,
  FiBell,
  FiFileText,
} from 'react-icons/fi';

const TABS = [
  { id: 'admin', label: 'Admin Dashboard', icon: FiLayers },
  { id: 'teacher', label: 'Teacher Dashboard', icon: FiUserCheck },
  { id: 'student', label: 'Student Dashboard', icon: FiBookOpen },
  { id: 'parent', label: 'Parent Dashboard', icon: FiUsers },
  { id: 'attendance', label: 'Attendance', icon: FiCheckCircle },
  { id: 'timetable', label: 'Timetable', icon: FiClock },
  { id: 'finance', label: 'Fee & Finance', icon: FiDollarSign },
  { id: 'exams', label: 'Exams & Results', icon: FiAward },
];

/* Demonstration data only — never exposes real institutional records */
const DEMO_VIEWS = {
  admin: {
    portalTitle: 'School Admin Overview (Demo)',
    kpis: [
      { label: 'Enrolled Students', value: '1,240', tag: 'Sample Cohort' },
      { label: 'Active Faculty', value: '68', tag: 'Departments' },
      { label: 'Active Classes', value: '36', tag: 'Sections A–C' },
      { label: 'Attendance Today', value: '94.2%', tag: 'Recorded' },
    ],
    rowsTitle: 'Recent Operational Activity',
    rows: [
      { col1: 'Midterm Assessment Schedule', col2: 'Grade 10 — Science', badge: 'Published', tone: 'emerald' },
      { col1: 'Daily Attendance Rollup', col2: '34 / 36 Classes Marked', badge: 'On Track', tone: 'indigo' },
      { col1: 'Term Fee Voucher Batch', col2: 'Spring Term Billing', badge: 'Active', tone: 'blue' },
    ],
  },
  teacher: {
    portalTitle: 'Teacher Workspace (Demo)',
    kpis: [
      { label: 'Assigned Classes', value: '5', tag: 'Weekly Load' },
      { label: 'Total Students', value: '164', tag: 'Across Sections' },
      { label: 'Active Assignments', value: '8', tag: 'Coursework' },
      { label: 'Pending Reviews', value: '14', tag: 'Submissions' },
    ],
    rowsTitle: 'Today’s Faculty Actions & Schedule',
    rows: [
      { col1: 'Period 1 • Mathematics', col2: 'Grade 10-A • Room 204', badge: 'Attendance Marked', tone: 'emerald' },
      { col1: 'Period 3 • Physics Lab', col2: 'Grade 9-B • Lab 02', badge: 'Upcoming', tone: 'indigo' },
      { col1: 'Assignment: Algebra Set 4', col2: '28 / 32 Submitted', badge: 'Grading', tone: 'amber' },
    ],
  },
  student: {
    portalTitle: 'Student Academic Portal (Demo)',
    kpis: [
      { label: 'Attendance Rate', value: '96.0%', tag: 'Term Standing' },
      { label: 'Enrolled Subjects', value: '7', tag: 'Core & Lab' },
      { label: 'Pending Tasks', value: '2', tag: 'Assignments' },
      { label: 'Latest Term Avg', value: '88.5%', tag: 'Grade A' },
    ],
    rowsTitle: 'Academic Snapshot',
    rows: [
      { col1: 'Computer Science • Midterm', col2: '92 / 100 Marks', badge: 'Pass', tone: 'emerald' },
      { col1: 'English Literature Essay', col2: 'Due Friday, 4:00 PM', badge: 'In Progress', tone: 'amber' },
      { col1: 'Monthly Tuition Voucher', col2: 'Term 2 Invoice', badge: 'Paid', tone: 'emerald' },
    ],
  },
  parent: {
    portalTitle: 'Parent Guardian Portal (Demo)',
    kpis: [
      { label: 'Linked Children', value: '2', tag: 'Active Profiles' },
      { label: 'Combined Attendance', value: '95.4%', tag: 'This Month' },
      { label: 'Published Results', value: '4', tag: 'Report Cards' },
      { label: 'Fee Vouchers', value: 'Clear', tag: 'No Overdue' },
    ],
    rowsTitle: 'Student Progress Feed',
    rows: [
      { col1: 'Ayaan Tariq • Grade 8-A', col2: 'Present Today • 08:00 AM', badge: 'Present', tone: 'emerald' },
      { col1: 'Zara Tariq • Grade 5-B', col2: 'Science Quiz: 19 / 20', badge: 'Graded', tone: 'indigo' },
      { col1: 'Parent-Teacher Briefing', col2: 'School Notice Board', badge: 'Announcement', tone: 'blue' },
    ],
  },
  attendance: {
    portalTitle: 'Attendance Register (Demo)',
    kpis: [
      { label: 'Selected Cohort', value: 'Grade 10-A', tag: '32 Students' },
      { label: 'Present', value: '29', tag: 'Marked' },
      { label: 'Absent', value: '2', tag: 'Notified' },
      { label: 'Late', value: '1', tag: 'Recorded' },
    ],
    rowsTitle: 'Class Attendance Sheet',
    rows: [
      { col1: 'Roll #01 • Demo Student A', col2: 'Morning Roll Call', badge: 'Present', tone: 'emerald' },
      { col1: 'Roll #02 • Demo Student B', col2: 'Morning Roll Call', badge: 'Present', tone: 'emerald' },
      { col1: 'Roll #03 • Demo Student C', col2: 'Medical Leave Note', badge: 'Absent', tone: 'rose' },
    ],
  },
  timetable: {
    portalTitle: 'Lecture Schedule Directory (Demo)',
    kpis: [
      { label: 'Scheduled Days', value: 'Mon–Fri', tag: 'Weekly Cycle' },
      { label: 'Daily Periods', value: '7', tag: '45 Min Slots' },
      { label: 'Assigned Rooms', value: '18', tag: 'Classrooms & Labs' },
      { label: 'Schedule Status', value: 'Active', tag: 'Current Term' },
    ],
    rowsTitle: 'Monday — Grade 10-A Lecture Schedule',
    rows: [
      { col1: 'Period 1 • 08:00 – 08:45', col2: 'Mathematics • Room 101', badge: 'Scheduled', tone: 'indigo' },
      { col1: 'Period 2 • 08:50 – 09:35', col2: 'Physics • Science Hall', badge: 'Scheduled', tone: 'indigo' },
      { col1: 'Period 3 • 09:40 – 10:25', col2: 'Computer Science • Lab 1', badge: 'Scheduled', tone: 'emerald' },
    ],
  },
  finance: {
    portalTitle: 'Fee & Voucher Management (Demo)',
    kpis: [
      { label: 'Vouchers Issued', value: '310', tag: 'Current Month' },
      { label: 'Paid Vouchers', value: '268', tag: 'Settled' },
      { label: 'Pending / Partial', value: '42', tag: 'Follow-up' },
      { label: 'Voucher Export', value: 'PDF Ready', tag: 'Printable' },
    ],
    rowsTitle: 'Fee Ledger & Printable Vouchers',
    rows: [
      { col1: 'INV-2026-104 • Tuition Fee', col2: 'Grade 10 • Due 10th', badge: 'Paid', tone: 'emerald' },
      { col1: 'INV-2026-105 • Lab & Tuition', col2: 'Grade 9 • Due 10th', badge: 'Pending', tone: 'amber' },
      { col1: 'INV-2026-106 • Transport Fee', col2: 'Route B • Monthly', badge: 'Paid', tone: 'emerald' },
    ],
  },
  exams: {
    portalTitle: 'Examinations & Results (Demo)',
    kpis: [
      { label: 'Scheduled Exams', value: '6', tag: 'Current Term' },
      { label: 'Passing Criteria', value: '40%', tag: 'Configurable' },
      { label: 'Date Sheets', value: 'Published', tag: 'All Classes' },
      { label: 'Result Verification', value: 'Live', tag: 'Gradebook' },
    ],
    rowsTitle: 'Examination Registry & Assessments',
    rows: [
      { col1: 'Midterm Assessment 2026', col2: 'Grade 10 • 100 Marks', badge: 'Published', tone: 'emerald' },
      { col1: 'Practical Evaluation', col2: 'Grade 9 • Computer Lab', badge: 'Ongoing', tone: 'indigo' },
      { col1: 'Final Term Date Sheet', col2: 'All Sections', badge: 'Draft', tone: 'amber' },
    ],
  },
};

const TONE_MAP = {
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  indigo: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
  blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20',
};

/**
 * Compact Hero Preview Composition reflecting the actual EduManage UI
 */
export const HeroDashboardMockup = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
    className="relative"
  >
    {/* Subtle ambient glow behind the frame */}
    <div className="absolute -inset-4 bg-gradient-to-tr from-blue-600/20 via-indigo-500/15 to-cyan-400/10 rounded-3xl blur-2xl pointer-events-none" />

    <div className="relative rounded-2xl bg-[#0B1326] border border-slate-700/80 shadow-2xl overflow-hidden">
      {/* Window chrome */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#070D1B] border-b border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          EduManage • Unified Portal Preview (Demo)
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
          7 Role Portals
        </span>
      </div>

      {/* App Shell */}
      <div className="grid grid-cols-12 min-h-[320px]">
        {/* Mini Sidebar */}
        <div className="hidden sm:flex sm:col-span-4 lg:col-span-3 flex-col justify-between bg-[#080F20] border-r border-slate-800/80 p-3.5 text-xs">
          <div className="space-y-1.5">
            <div className="px-2.5 py-2 rounded-lg bg-indigo-600/25 text-indigo-300 font-semibold flex items-center gap-2">
              <FiLayers className="w-3.5 h-3.5" /> Dashboard
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiUsers className="w-3.5 h-3.5" /> Students
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiUserCheck className="w-3.5 h-3.5" /> Teachers
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiCalendar className="w-3.5 h-3.5" /> Attendance
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiClock className="w-3.5 h-3.5" /> Timetable
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiAward className="w-3.5 h-3.5" /> Exams & Results
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-400 flex items-center gap-2">
              <FiDollarSign className="w-3.5 h-3.5" /> Fee Vouchers
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Demonstration View</span>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="col-span-12 sm:col-span-8 lg:col-span-9 p-4 sm:p-5 space-y-4 bg-gradient-to-br from-[#0E172E] to-[#0B1326]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-indigo-300 font-semibold uppercase tracking-wider">
                Administration Workspace
              </p>
              <h4 className="text-sm sm:text-base font-bold text-white">
                Academic & Operational Overview
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
                <FiBell className="w-3.5 h-3.5" />
              </span>
              <span className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
                <FiFileText className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Students</span>
              <p className="text-lg font-bold text-white mt-0.5">1,240</p>
              <span className="text-[10px] text-emerald-400">Active Cohort</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Attendance</span>
              <p className="text-lg font-bold text-white mt-0.5">94.2%</p>
              <span className="text-[10px] text-indigo-400">Daily Register</span>
            </div>
            <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Timetable</span>
              <p className="text-lg font-bold text-white mt-0.5">36 Classes</p>
              <span className="text-[10px] text-sky-400">Scheduled</span>
            </div>
          </div>

          {/* Mini Table */}
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span>Live Module Snapshot</span>
              <span className="text-slate-500">Demo Data</span>
            </div>
            <div className="divide-y divide-slate-800/70 text-xs">
              {DEMO_VIEWS.admin.rows.map((r) => (
                <div key={r.col1} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-200 truncate">{r.col1}</p>
                    <p className="text-[11px] text-slate-400 truncate">{r.col2}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${TONE_MAP[r.tone]}`}>
                    {r.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

/**
 * Interactive 8-tab Dashboard Showcase for the Homepage
 */
export const InteractiveDashboardShowcase = () => {
  const [activeTab, setActiveTab] = useState('admin');
  const view = DEMO_VIEWS[activeTab];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="System Interface Previews"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#0F172A] dark:bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                  : 'bg-white dark:bg-[#111C33] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Preview Window */}
      <div className="rounded-2xl bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Top Chrome */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#080F1E] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {view.portalTitle}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50">
            Demonstration Data Only
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {view.kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#131F38] border border-slate-200/80 dark:border-slate-800"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {kpi.value}
                </p>
                <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  {kpi.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50/80 dark:bg-[#131F38] border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              {view.rowsTitle}
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {view.rows.map((row) => (
                <div
                  key={row.col1}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {row.col1}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {row.col2}
                    </p>
                  </div>
                  <span
                    className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold border ${TONE_MAP[row.tone]}`}
                  >
                    {row.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
