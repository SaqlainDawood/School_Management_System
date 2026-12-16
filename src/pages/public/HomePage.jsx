import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiVolume2, FiCalendar, FiBook, FiAward, FiLogIn } from 'react-icons/fi';
import HeroCarousel from '../../components/public/HeroCarousel';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig, PORTAL_LOGIN_URL } from '../../config/schoolConfig';

/* ─── Section Label ─── */
const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

/* ─── Gold Button ─── */
const GoldBtn = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
    {children} <FiArrowRight className="w-4 h-4" />
  </Link>
);

/* ─── Outline Button ─── */
const OutlineBtn = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0B1739] text-[#0B1739] text-sm font-bold rounded-sm hover:bg-[#0B1739] hover:text-white transition-colors">
    {children} <FiArrowRight className="w-4 h-4" />
  </Link>
);

const HomePage = () => {
  const [galleryFilter, setGalleryFilter] = useState('All Photos');

  const filteredGallery = schoolConfig.gallery.filter(
    (img) => galleryFilter === 'All Photos' || img.cat === galleryFilter
  );

  return (
    <>
      <PublicSeo title={`${schoolConfig.name} — ${schoolConfig.motto}`} description={schoolConfig.tagline} />

      {/* 1. Hero Carousel */}
      <HeroCarousel />

      {/* 2. Announcements Bar */}
      <section className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-7 h-7 rounded bg-[#0B1739] flex items-center justify-center">
                <FiVolume2 className="w-3.5 h-3.5 text-[#C8A45D]" />
              </div>
              <span className="text-xs font-bold text-[#0B1739] uppercase tracking-wider">Latest Announcements</span>
            </div>
            <div className="flex flex-wrap gap-x-10 gap-y-2 flex-1 min-w-0">
              {schoolConfig.announcements.map((a) => (
                <div key={a.id} className="flex items-start gap-2 text-sm">
                  <FiCalendar className="w-3.5 h-3.5 text-[#C8A45D] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-[#0B1739]">{a.label}</span>
                    <span className="text-slate-500 ml-1.5">{a.text}</span>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/news" className="text-xs font-bold text-[#C8A45D] flex items-center gap-1 shrink-0 hover:underline">
              View All <FiArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Welcome to Our School */}
      <section className="py-16 lg:py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Images */}
            <div className="relative">
              <div className="relative rounded-sm overflow-hidden aspect-[4/3]">
                <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&h=600&fit=crop" alt="Students learning" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -right-6 w-48 h-36 rounded-sm overflow-hidden border-4 border-white shadow-xl hidden lg:block">
                <img src="https://images.unsplash.com/photo-1529390079861-591de354faf5?w=400&h=280&fit=crop" alt="Classroom activity" className="w-full h-full object-cover" />
              </div>
            </div>
            {/* Text */}
            <div className="lg:pl-8">
              <SectionLabel>Welcome to {schoolConfig.name.split(' ')[0]}</SectionLabel>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0B1739] leading-tight mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                A Place to Learn,<br />Grow and Belong
              </h2>
              <p className="text-slate-600 leading-relaxed mb-5">
                {schoolConfig.name} is committed to providing a well-rounded education that nurtures curiosity, builds character, and empowers students to succeed in a rapidly changing world.
              </p>
              <div className="grid grid-cols-2 gap-2.5 mb-6 text-sm">
                {['Academic Excellence', 'Safe & Inclusive Environment', 'Holistic Development', 'Values & Leadership'].map((t) => (
                  <div key={t} className="flex items-center gap-2 text-slate-700">
                    <FiCheckCircle className="w-4 h-4 text-[#C8A45D] shrink-0" /> {t}
                  </div>
                ))}
              </div>
              <OutlineBtn to="/about">Discover More</OutlineBtn>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Principal's Message */}
      <section className="py-14 bg-[#0B1739] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Portrait */}
            <div className="lg:col-span-3">
              <div className="w-36 h-36 lg:w-44 lg:h-44 mx-auto rounded-sm overflow-hidden border-4 border-[#C8A45D] shadow-lg">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&face" alt="Principal" className="w-full h-full object-cover" />
              </div>
            </div>
            {/* Quote */}
            <div className="lg:col-span-6">
              <SectionLabel>Principal's Message</SectionLabel>
              <blockquote className="text-xl sm:text-2xl font-semibold text-white leading-relaxed italic mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                {schoolConfig.principal.quote}
              </blockquote>
              <div className="mt-4">
                <p className="font-bold text-[#C8A45D]">{schoolConfig.principal.name}</p>
                <p className="text-slate-300 text-sm">{schoolConfig.principal.title}</p>
              </div>
            </div>
            {/* Vision */}
            <div className="lg:col-span-3 border-l border-white/20 pl-8">
              <div className="w-10 h-10 rounded-full bg-[#C8A45D]/20 border border-[#C8A45D]/40 flex items-center justify-center mb-3">
                <FiAward className="w-5 h-5 text-[#C8A45D]" />
              </div>
              <h4 className="font-bold text-[#C8A45D] mb-2 text-sm uppercase tracking-widest">Our Vision</h4>
              <p className="text-slate-300 text-sm leading-relaxed">{schoolConfig.principal.vision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Academic Programs */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <SectionLabel>Our Academic Programs</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Comprehensive Education<br />for Every Stage
              </h2>
            </div>
            <Link to="/academics" className="text-sm font-bold text-[#C8A45D] flex items-center gap-1 hover:underline hidden sm:flex">
              View All Programs <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {schoolConfig.programs.map((p) => (
              <Link key={p.id} to="/academics" className="group flex flex-col rounded-sm overflow-hidden border border-gray-100 hover:shadow-lg hover:border-[#C8A45D] transition-all duration-300">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3 flex-1">
                  <h3 className="font-bold text-[#0B1739] text-sm">{p.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{p.desc}</p>
                  <p className="text-xs font-semibold text-[#C8A45D] mt-1">{p.grades}</p>
                </div>
                <div className="px-3 pb-3">
                  <span className="text-xs font-bold text-[#C8A45D] flex items-center gap-1 group-hover:gap-2 transition-all">
                    Explore <FiArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Our School */}
      <section className="py-16 lg:py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <SectionLabel>Why Choose Us</SectionLabel>
            <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              A School That Cares About<br />Every Student
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {schoolConfig.whyChooseUs.map((w) => (
              <div key={w.title} className="bg-white p-6 rounded-sm border border-gray-100 hover:shadow-md hover:border-[#C8A45D] transition-all group">
                <div className="text-3xl mb-3">{w.icon}</div>
                <h3 className="font-bold text-[#0B1739] mb-2">{w.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Facilities + Campus Life Side-by-Side */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Facilities */}
            <div>
              <SectionLabel>Our World-Class Facilities</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739] mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                A Modern Campus Equipped for Excellence
              </h2>
              <p className="text-sm text-slate-600 mb-5">A modern campus with exceptional learning and co-curricular resources.</p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                {schoolConfig.facilities.slice(0, 4).map((f) => (
                  <div key={f.id} className="relative rounded-sm overflow-hidden aspect-video group">
                    <img src={f.image} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-[#0B1739]/50 group-hover:bg-[#0B1739]/30 transition-colors" />
                    <span className="absolute bottom-2 left-2 text-white text-xs font-bold">{f.title}</span>
                  </div>
                ))}
              </div>
              <OutlineBtn to="/facilities">Explore Facilities</OutlineBtn>
            </div>
            {/* Campus Life */}
            <div>
              <SectionLabel>Campus Life</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739] mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                More Than Academics
              </h2>
              <p className="text-sm text-slate-600 mb-5">A vibrant school experience beyond the classroom.</p>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Sports', img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=280&fit=crop' },
                  { label: 'Arts & Creativity', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=280&fit=crop' },
                  { label: 'Events & Celebrations', img: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400&h=280&fit=crop' },
                ].map((item) => (
                  <div key={item.label} className="relative rounded-sm overflow-hidden aspect-video group">
                    <img src={item.img} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-[#0B1739]/40" />
                    <span className="absolute bottom-2 left-2 text-white text-xs font-bold">{item.label}</span>
                  </div>
                ))}
              </div>
              <GoldBtn to="/campus-life">Discover Campus Life</GoldBtn>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Faculty */}
      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <SectionLabel>Our Faculty</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Experienced & Dedicated Educators
              </h2>
            </div>
            <Link to="/faculty" className="text-sm font-bold text-[#C8A45D] flex items-center gap-1 hover:underline hidden sm:flex">
              View All <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {schoolConfig.faculty.map((f) => (
              <div key={f.id} className="bg-white rounded-sm border border-gray-100 p-5 text-center hover:shadow-md hover:border-[#C8A45D] transition-all">
                <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-3 border-2 border-[#C8A45D]/30">
                  <img src={f.image} alt={f.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-[#0B1739] text-sm">{f.name}</h3>
                <p className="text-xs text-[#C8A45D] font-semibold">{f.dept}</p>
                <p className="text-xs text-slate-500 mt-1">{f.qualification}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. News & Events */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <SectionLabel>News & Events</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Latest Updates from Our School
              </h2>
            </div>
            <Link to="/news" className="text-sm font-bold text-[#C8A45D] flex items-center gap-1 hover:underline hidden sm:flex">
              View All <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {schoolConfig.news.map((n) => (
              <div key={n.id} className="group rounded-sm overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
                <div className="relative aspect-video overflow-hidden">
                  <img src={n.image} alt={n.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#C8A45D] text-white text-xs font-bold rounded-sm">{n.category}</span>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400 mb-1.5">{n.date}</p>
                  <h3 className="font-bold text-[#0B1739] text-sm mb-2 leading-snug">{n.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{n.desc}</p>
                  <Link to="/news" className="text-xs font-bold text-[#C8A45D] flex items-center gap-1 hover:underline">
                    Read More <FiArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Gallery Preview */}
      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <SectionLabel>Our Gallery</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Life at {schoolConfig.name.split(' ')[0]}
              </h2>
              <p className="text-sm text-slate-500 mt-1">Moments that make our school community special.</p>
            </div>
            <Link to="/gallery" className="text-sm font-bold text-[#C8A45D] flex items-center gap-1 hover:underline hidden sm:flex">
              View Gallery <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {/* Filter tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['All Photos', 'Campus', 'Classrooms', 'Sports', 'School Events'].map((cat) => (
              <button key={cat} onClick={() => setGalleryFilter(cat)}
                className={`px-4 py-1.5 text-xs font-bold rounded-full border transition-colors ${galleryFilter === cat ? 'bg-[#0B1739] text-white border-[#0B1739]' : 'border-gray-200 text-slate-600 hover:border-[#C8A45D] hover:text-[#C8A45D]'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {filteredGallery.slice(0, 5).map((img) => (
              <div key={img.id} className="relative aspect-square rounded-sm overflow-hidden group cursor-pointer">
                <img src={img.src} alt={img.alt} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-[#0B1739]/0 group-hover:bg-[#0B1739]/30 transition-colors flex items-center justify-center">
                  <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Admissions CTA */}
      <section className="py-16 bg-[#0B1739] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&h=600&fit=crop" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#C8A45D]/20 border border-[#C8A45D]/40 mb-5">
            <FiBook className="w-6 h-6 text-[#C8A45D]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Admissions Are Open!
          </h2>
          <p className="text-slate-300 text-base mb-7 max-w-lg mx-auto">
            Give your child the advantage of a world-class education at {schoolConfig.name}.
          </p>
          <Link to="/admissions" className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C8A45D] text-white font-bold rounded-sm hover:bg-[#b8923d] transition-colors shadow-lg text-sm">
            Apply for Admission <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 12. School Portal Access */}
      <section className="py-14 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div>
              <SectionLabel>Access Your School Portal</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Your Digital School Platform
              </h2>
              <p className="text-slate-500 text-sm mt-1">A unified digital platform for administrators, teachers, students, and parents.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { label: 'Admin Portal', icon: '🏫', role: PORTAL_LOGIN_URL },
                { label: 'Teacher Portal', icon: '👩‍🏫', role: PORTAL_LOGIN_URL },
                { label: 'Student Portal', icon: '🎓', role: PORTAL_LOGIN_URL },
                { label: 'Parent Portal', icon: '👨‍👩‍👧', role: PORTAL_LOGIN_URL },
              ].map((p) => (
                <a
                  key={p.label}
                  href={p.role}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 px-5 py-4 border border-gray-200 rounded-sm hover:border-[#C8A45D] hover:shadow-md transition-all group min-w-[110px]"
                >
                  <span className="text-2xl">{p.icon}</span>
                  <span className="text-xs font-bold text-[#0B1739] text-center">{p.label}</span>
                </a>
              ))}
            </div>
            <a
              href={PORTAL_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-[#0B1739] text-white text-sm font-bold rounded-sm hover:bg-[#162660] transition-colors shrink-0"
            >
              <FiLogIn className="w-4 h-4" /> Portal Login
            </a>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
