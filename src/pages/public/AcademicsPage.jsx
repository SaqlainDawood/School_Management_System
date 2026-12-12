import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const AcademicsPage = () => (
  <>
    <PublicSeo title={`Academics — ${schoolConfig.name}`} description="Explore our comprehensive academic programs from Early Years to Higher Secondary." />

    {/* Hero */}
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1529390079861-591de354faf5?w=1600&h=600&fit=crop" alt="Academics" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/70 to-transparent" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionLabel>Academics</SectionLabel>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Learning Pathways<br />for Every Stage
        </h1>
        <p className="text-white/80 max-w-lg">Comprehensive, structured education that grows with every child — from their first years to university preparation.</p>
      </div>
    </section>

    {/* Programs */}
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <SectionLabel>Our Academic Programs</SectionLabel>
          <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Comprehensive Education for Every Stage
          </h2>
        </div>
        <div className="space-y-8">
          {schoolConfig.programs.map((p, i) => (
            <div key={p.id} className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-center ${i % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
              <div className={`relative aspect-[16/9] rounded-sm overflow-hidden ${i % 2 !== 0 ? 'lg:order-2' : ''}`}>
                <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
              </div>
              <div className={i % 2 !== 0 ? 'lg:order-1' : ''}>
                <span className="text-xs font-bold text-[#C8A45D] uppercase tracking-widest">{p.grades}</span>
                <h3 className="text-2xl font-bold text-[#0B1739] mt-1 mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{p.title}</h3>
                <p className="text-slate-600 leading-relaxed mb-4">{p.desc}</p>
                <Link to="/admissions" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
                  Explore Program <FiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

export default AcademicsPage;
