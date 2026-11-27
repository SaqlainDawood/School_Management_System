import React from 'react';
import { FiMessageSquare } from 'react-icons/fi';

/**
 * Optional Testimonials section prepared for future genuine school endorsements.
 * Remains hidden when no verified testimonials are provided.
 */
const TestimonialsSection = ({ testimonials = [] }) => {
  if (!Array.isArray(testimonials) || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50 mb-3">
            <FiMessageSquare className="text-xs" />
            Institutional Feedback
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Trusted by School Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-6 rounded-2xl bg-white dark:bg-[#162033] border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                “{item.quote}”
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.author}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.role}{item.institution ? ` • ${item.institution}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
