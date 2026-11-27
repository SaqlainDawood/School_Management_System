import React from 'react';
import { Link } from 'react-router-dom';
import { FiLayers, FiShield, FiUsers, FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';

const AboutPage = () => {
  return (
    <>
      <PublicSeo
        title="About Us"
        description="Learn about the EduManage School Management System architecture, mission, and role-based academic platform."
      />

      <section className="py-16 lg:py-20 bg-gradient-to-b from-[#070E1F] to-[#0F2147] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            About EduManage
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Built to Simplify School Operations from the Ground Up
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            EduManage is a modern, web-based School Management System designed to connect administration, faculty, students, and families in one structured digital platform.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-[#070D19]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#111C33] border border-slate-200 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <FiLayers className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Unified Academic Core
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Brings admissions, classes, subjects, timetables, attendance, exams, results, fee vouchers, library, and transport into one cohesive application.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#111C33] border border-slate-200 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <FiShield className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Role-Separated Access
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Each user role—from School Admin and Teacher to Student and Parent—operates inside a dedicated portal governed by protected routes.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#111C33] border border-slate-200 dark:border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <FiUsers className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Clear Communication
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Helps schools keep attendance, exam schedules, announcements, and fee records transparent and accessible across devices.
              </p>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-slate-50 dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Want to see EduManage in action for your school?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Request a guided demo or send us your institutional requirements.
              </p>
            </div>
            <Link
              to="/request-demo"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5] shrink-0"
            >
              <span>Request a Demo</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPage;
