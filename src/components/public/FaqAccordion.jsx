import React, { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';

export const FAQ_ITEMS = [
  {
    question: 'What is the School Management System?',
    answer:
      'EduManage is a unified web-based School Management System that brings student enrollment, faculty records, classes and subjects, daily attendance, timetables, examinations, grading, fee management, library, transport, and announcements into one organized platform.',
  },
  {
    question: 'Who can use the platform?',
    answer:
      'EduManage provides dedicated, role-based portals for School Administrators, Teachers, Students, Parents, Academic Coordinators, Examination Controllers, and Super Administrators overseeing multiple schools.',
  },
  {
    question: 'How does school onboarding work?',
    answer:
      'Schools start by requesting a walkthrough demo. Once your institution is configured in the system, administrators create academic classes, sections, and subjects, enroll students and faculty accounts, and set up timetables and examination schedules.',
  },
  {
    question: 'Can teachers access their own dashboards?',
    answer:
      'Yes. Teachers log in to a dedicated Teacher Portal where they can view assigned classes and student rosters, mark daily attendance, create and review coursework assignments, enter assessment grades, and manage their faculty profile.',
  },
  {
    question: 'Can students and parents access their information?',
    answer:
      'Yes. Students can check their attendance records, weekly timetable, assignments, exam results, and fee status in the Student Portal. Parents have a dedicated Parent Portal to monitor their linked children’s attendance, exam results, and fee records.',
  },
  {
    question: 'Is the platform mobile-friendly?',
    answer:
      'Yes. Both the public website and all internal EduManage portals are built with responsive layouts that adapt cleanly across smartphones, tablets, laptops, and desktop monitors, with light and dark theme support.',
  },
  {
    question: 'How can a school request a demo?',
    answer:
      'You can request a personalized walkthrough using our Request a Demo page. Provide your institution name, contact details, student count, and any specific operational requirements, and our team will follow up.',
  },
  {
    question: 'How can schools contact support?',
    answer:
      'Existing and prospective schools can reach our team directly through the Contact Us page. Select your inquiry topic and submit your message for assistance with onboarding or technical questions.',
  },
];

const FaqAccordion = ({ items = FAQ_ITEMS }) => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`rounded-2xl border transition-colors ${
              isOpen
                ? 'bg-white dark:bg-[#111C33] border-indigo-200 dark:border-indigo-800/70 shadow-sm'
                : 'bg-white/70 dark:bg-[#0D1629] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl"
            >
              <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                {item.question}
              </span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                  isOpen
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rotate-180'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                <FiChevronDown className="w-4 h-4" />
              </span>
            </button>

            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-0 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 mt-1 pt-3.5">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FaqAccordion;
