import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import FaqAccordion, { FAQ_ITEMS } from '../../components/public/FaqAccordion';

const FaqPage = () => {
  const [query, setQuery] = useState('');

  const filtered = FAQ_ITEMS.filter(
    (item) =>
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <PublicSeo
        title="Frequently Asked Questions"
        description="Answers to common questions about EduManage School Management System, portals, onboarding, and support."
      />

      <section className="py-16 bg-gradient-to-b from-[#070E1F] to-[#0F2147] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            Help & Information
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Find clear answers about how EduManage works for administrators, teachers, students, and parents.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="relative">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQ"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {filtered.length > 0 ? (
            <FaqAccordion items={filtered} />
          ) : (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
              No questions matched “{query}”. Try another keyword or contact our team.
            </div>
          )}

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Still have questions?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Reach out directly or schedule a live walkthrough.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Contact Us
              </Link>
              <Link
                to="/request-demo"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500"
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

export default FaqPage;
