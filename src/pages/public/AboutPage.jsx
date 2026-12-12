import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const AboutPage = () => (
  <>
    <PublicSeo title={`About Us — ${schoolConfig.name}`} description={`Learn about ${schoolConfig.name}, our mission, vision, and educational philosophy.`} />

    {/* Hero */}
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&h=600&fit=crop" alt="School building" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/70 to-transparent" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionLabel>About Our School</SectionLabel>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Our Story, Our Values,<br />Our Community
        </h1>
        <p className="text-white/80 max-w-lg">A school built on a passion for learning, a commitment to character, and a belief in the potential of every student.</p>
      </div>
    </section>

    {/* Welcome */}
    <section className="py-16 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[4/3] rounded-sm overflow-hidden">
            <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&h=600&fit=crop" alt="Students" className="w-full h-full object-cover" />
          </div>
          <div>
            <SectionLabel>Welcome to {schoolConfig.name.split(' ')[0]}</SectionLabel>
            <h2 className="text-3xl font-bold text-[#0B1739] mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              A Place to Learn, Grow and Belong
            </h2>
            <p className="text-slate-600 leading-relaxed mb-4">{schoolConfig.name} is committed to providing a well-rounded education that nurtures curiosity, builds character, and empowers students to succeed in a rapidly changing world.</p>
            <p className="text-slate-600 leading-relaxed mb-5">Founded with a vision to create an inclusive, innovative, and inspiring learning environment, we serve students from Early Years through Higher Secondary education.</p>
            {['Academic Excellence', 'Safe & Inclusive Environment', 'Holistic Development', 'Values & Leadership'].map((t) => (
              <div key={t} className="flex items-center gap-2 text-sm text-slate-700 mb-2">
                <FiCheckCircle className="w-4 h-4 text-[#C8A45D] shrink-0" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Principal */}
    <section id="principal" className="py-16 bg-[#0B1739] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-3 text-center">
            <div className="w-40 h-40 mx-auto rounded-sm overflow-hidden border-4 border-[#C8A45D]">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop" alt="Principal" className="w-full h-full object-cover" />
            </div>
            <div className="mt-4">
              <p className="font-bold text-[#C8A45D]">{schoolConfig.principal.name}</p>
              <p className="text-slate-300 text-sm">{schoolConfig.principal.title}</p>
            </div>
          </div>
          <div className="lg:col-span-6">
            <SectionLabel>A Message from the Principal</SectionLabel>
            <blockquote className="text-xl font-semibold italic text-white leading-relaxed" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              {schoolConfig.principal.quote}
            </blockquote>
          </div>
          <div id="vision" className="lg:col-span-3 border-l border-white/20 pl-8">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-3">Our Vision</h4>
            <p className="text-slate-300 text-sm leading-relaxed">{schoolConfig.principal.vision}</p>
          </div>
        </div>
      </div>
    </section>

    {/* Mission + Values */}
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <SectionLabel>Mission & Values</SectionLabel>
          <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>What We Stand For</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Our Mission', icon: '🎯', text: 'To provide an exceptional, inclusive education that develops academic excellence, ethical values, and lifelong skills in every student.' },
            { title: 'Our Vision', icon: '🌟', text: 'To be a globally recognized institution known for nurturing confident, compassionate, and creative leaders who make a positive impact on the world.' },
            { title: 'Our Values', icon: '💎', text: 'Integrity, Excellence, Respect, Creativity, Collaboration, and Community — these core values guide everything we do at our school.' },
          ].map((v) => (
            <div key={v.title} className="p-6 border border-gray-100 rounded-sm hover:shadow-md hover:border-[#C8A45D] transition-all text-center">
              <div className="text-4xl mb-3">{v.icon}</div>
              <h3 className="font-bold text-[#0B1739] mb-2">{v.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{v.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-14 bg-[#FAF9F6] text-center">
      <div className="max-w-2xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-[#0B1739] mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Ready to Join Our Community?</h2>
        <p className="text-slate-600 text-sm mb-6">We welcome families who share our passion for learning and growth.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
            Apply for Admission <FiArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 border border-[#0B1739] text-[#0B1739] text-sm font-bold rounded-sm hover:bg-[#0B1739] hover:text-white transition-colors">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default AboutPage;
