import React from 'react';
import PublicSeo from '../../components/public/PublicSeo';

const PrivacyPolicyPage = () => {
  return (
    <>
      <PublicSeo
        title="Privacy Policy (Draft)"
        description="Draft Privacy Policy for the EduManage School Management System."
      />

      <section className="py-14 lg:py-20 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#111C33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 space-y-6">
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold">
              DRAFT DOCUMENT — Pending institutional legal review and formal approval before production enforcement.
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Privacy Policy
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Status: Draft • EduManage School Management System
              </p>
            </div>

            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Information Collected via Public Forms
                </h2>
                <p>
                  When you submit a Demo Request or Contact Us inquiry, the platform collects the contact and institutional details you voluntarily provide (such as full name, school name, email address, phone number, and message content) solely to respond to your inquiry.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  2. Institutional Portal Records
                </h2>
                <p>
                  Authenticated school users (administrators, teachers, students, parents, coordinators, and examination staff) access academic, attendance, timetable, examination, and fee records strictly under the governance of their respective school institution.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  3. Browser Storage & Session Tokens
                </h2>
                <p>
                  Authenticated sessions use browser storage for JWT authentication tokens and user interface theme preferences. Public marketing pages do not require login or expose internal institutional data.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default PrivacyPolicyPage;
