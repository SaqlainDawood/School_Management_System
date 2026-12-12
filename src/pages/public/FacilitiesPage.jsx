import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const FacilitiesPage = () => (
  <>
    <PublicSeo title={`Facilities — ${schoolConfig.name}`} description={`Explore modern classrooms, laboratories, library, and sports facilities at ${schoolConfig.name}.`} />

    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1600&h=600&fit=crop" alt="Campus Library" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/70 to-transparent" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionLabel>Campus Facilities</SectionLabel>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          A Campus Designed<br />for Discovery
        </h1>
        <p className="text-white/80 max-w-lg">Purpose-built learning spaces, science &amp; computing laboratories, library resources, and athletic grounds (demonstration overview).</p>
      </div>
    </section>

    <section className="py-16 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schoolConfig.facilities.map((f) => (
            <div key={f.id} className="bg-white rounded-sm overflow-hidden border border-gray-100 hover:shadow-lg hover:border-[#C8A45D] transition-all group">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={f.image} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              </div>
              <div className="p-6">
                <h2 className="text-xl font-bold text-[#0B1739] mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  {f.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-[#0B1739] text-white p-8 sm:p-10 rounded-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <SectionLabel>Campus Visits</SectionLabel>
            <h3 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Schedule a Guided Campus Tour
            </h3>
            <p className="text-slate-300 text-sm mt-1">Visit our classrooms, laboratories, and sports facilities in person.</p>
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors shrink-0">
            Book a Visit <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default FacilitiesPage;
