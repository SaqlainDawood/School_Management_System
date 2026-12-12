import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const EventDetailsPage = () => {
  const { id } = useParams();
  const article =
    schoolConfig.news.find((n) => String(n.id) === String(id)) || schoolConfig.news[0];

  return (
    <>
      <PublicSeo title={`${article.title} — ${schoolConfig.name}`} description={article.desc} />

      <section className="py-16 bg-[#0B1739] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/news" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-5 hover:underline">
            <FiArrowLeft className="w-3.5 h-3.5" /> Back to News &amp; Events
          </Link>
          <div className="flex items-center gap-3 text-xs text-slate-300 mb-3">
            <span className="px-2.5 py-1 bg-[#C8A45D] text-white font-bold rounded-sm">{article.category}</span>
            <span className="flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5 text-[#C8A45D]" /> {article.date} (Demonstration)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            {article.title}
          </h1>
        </div>
      </section>

      <section className="py-14 bg-[#FAF9F6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-sm overflow-hidden shadow-md aspect-[16/9]">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
          </div>
          <div className="bg-white p-8 rounded-sm border border-gray-100 space-y-4 text-slate-700 leading-relaxed">
            <p className="text-base font-medium text-[#0B1739]">{article.desc}</p>
            <p className="text-sm">
              This is a frontend demonstration article template for {schoolConfig.name}. Once connected to the school&apos;s publishing workflow, full event coverage, schedules, and announcements will appear here dynamically.
            </p>
            <div className="pt-4 border-t border-gray-100 flex flex-wrap justify-between items-center gap-4">
              <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1739] hover:text-[#C8A45D]">
                <FiArrowLeft className="w-4 h-4" /> All News &amp; Events
              </Link>
              <Link to="/admissions" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
                Explore Admissions <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default EventDetailsPage;
