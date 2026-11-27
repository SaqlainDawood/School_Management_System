import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';

const PublicNotFoundPage = () => {
  return (
    <>
      <PublicSeo
        title="Page Not Found"
        description="The requested page could not be found."
        noIndex
      />

      <section className="py-24 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50">
            ERROR 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            The page you are looking for may have been moved or does not exist. Return to the homepage or request a walkthrough demo.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5]"
            >
              <FiHome className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              to="/request-demo"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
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

export default PublicNotFoundPage;
