import React from 'react';
import PublicSeo from '../../components/public/PublicSeo';

const TermsOfServicePage = () => {
  return (
    <>
      <PublicSeo
        title="Terms of Service (Draft)"
        description="Draft Terms of Service for the EduManage School Management System."
      />

      <section className="py-14 lg:py-20 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#111C33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 space-y-6">
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold">
              DRAFT DOCUMENT — Pending institutional legal review and formal approval before production enforcement.
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Terms of Service
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Status: Draft • EduManage School Management System
              </p>
            </div>

            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Authorized Use
                </h2>
                <p>
                  Access to internal EduManage portals is restricted to authorized institutional personnel, students, and parents/guardians provisioned by their school administration.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  2. Account Responsibility
                </h2>
                <p>
                  Users are responsible for maintaining the confidentiality of their login credentials and using only the modules permitted for their assigned institutional role.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  3. Public Website Information
                </h2>
                <p>
                  Interface previews shown on the public website use demonstration data only. Actual school workflows and configurations are governed by each institution&apos;s onboarding agreement.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TermsOfServicePage;
