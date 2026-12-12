import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCalendar } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const NewsEventsPage = () => {
  const categories = ['All', ...Array.from(new Set(schoolConfig.news.map((n) => n.category)))];
  const [selectedCat, setSelectedCat] = useState('All');

  const filteredNews = schoolConfig.news.filter(
    (n) => selectedCat === 'All' || n.category === selectedCat
  );

  return (
    <>
      <PublicSeo title={`News & Events — ${schoolConfig.name}`} description={`Latest school announcements, news updates, and upcoming calendar events at ${schoolConfig.name}.`} />

      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1600&h=600&fit=crop" alt="News and Events" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/75 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>News &amp; Events</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Latest Updates &amp; School Calendar
          </h1>
          <p className="text-white/80 max-w-lg">Stay informed on school highlights, academic notices, and upcoming campus events (demonstration content).</p>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-1.5 text-xs font-bold rounded-full border transition-colors ${
                  selectedCat === cat
                    ? 'bg-[#0B1739] text-white border-[#0B1739]'
                    : 'bg-white border-gray-200 text-slate-600 hover:border-[#C8A45D] hover:text-[#C8A45D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* News Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {filteredNews.map((n) => (
              <div key={n.id} className="bg-white rounded-sm overflow-hidden border border-gray-100 hover:shadow-lg transition-all group">
                <div className="relative aspect-video overflow-hidden">
                  <img src={n.image} alt={n.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#C8A45D] text-white text-xs font-bold rounded-sm">{n.category}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                    <FiCalendar className="w-3.5 h-3.5 text-[#C8A45D]" /> {n.date}
                  </p>
                  <h2 className="font-bold text-[#0B1739] text-lg mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                    {n.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">{n.desc}</p>
                  <Link to={`/news/${n.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8A45D] hover:underline">
                    Read More <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming Events */}
          <div>
            <SectionLabel>Upcoming Calendar</SectionLabel>
            <h2 className="text-3xl font-bold text-[#0B1739] mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              What&apos;s Happening at School
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {schoolConfig.events.map((ev) => (
                <div key={ev.id} className="bg-white border border-gray-100 rounded-sm overflow-hidden flex items-stretch hover:border-[#C8A45D] transition-all">
                  <div className="bg-[#0B1739] text-white px-5 py-4 flex flex-col items-center justify-center shrink-0 min-w-[84px]">
                    <span className="text-xs font-bold text-[#C8A45D] uppercase tracking-widest">{ev.month}</span>
                    <span className="text-3xl font-bold">{ev.day}</span>
                  </div>
                  <div className="p-4 flex flex-col justify-center">
                    <h3 className="font-bold text-[#0B1739] text-sm mb-1">{ev.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{ev.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default NewsEventsPage;
