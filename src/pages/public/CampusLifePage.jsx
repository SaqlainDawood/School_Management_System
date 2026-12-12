import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const VALUES = [
  { icon: '🏆', label: 'Talent Development' },
  { icon: '🤝', label: 'Teamwork & Leadership' },
  { icon: '💡', label: 'Creativity & Innovation' },
  { icon: '❤️', label: 'Character Building' },
];

const GalleryPage = () => {
  const [filter, setFilter] = useState('All Photos');
  const [lightbox, setLightbox] = useState(null);

  const filtered = schoolConfig.gallery.filter(
    (img) => filter === 'All Photos' || img.cat === filter
  );

  return (
    <>
      <PublicSeo title={`Campus Life & Gallery — ${schoolConfig.name}`} description="Discover vibrant campus life and explore our photo gallery." />

      {/* Hero */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1529390079861-591de354faf5?w=1600&h=600&fit=crop" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>Campus Life &amp; Gallery</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Life Beyond the<br />Classroom
          </h1>
          <p className="text-white/80 text-base max-w-md mb-7">A vibrant school experience that nurtures talent, builds character and creates lifelong memories.</p>
          <div className="flex gap-3">
            <Link to="/gallery" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
              Explore Gallery <FiArrowRight className="w-4 h-4" />
            </Link>
            <a href="#activities" className="inline-flex items-center gap-2 px-6 py-3 border border-white/50 text-white text-sm font-bold rounded-sm hover:bg-white/10 transition-colors">
              Discover Activities
            </a>
          </div>
        </div>
      </section>

      {/* Well Rounded Learning Journey */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="grid grid-cols-2 gap-3">
                {[
                  'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=300&fit=crop',
                  'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop',
                  'https://images.unsplash.com/photo-1588072432836-e10032774350?w=400&h=300&fit=crop',
                  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop',
                ].map((src, i) => (
                  <div key={i} className={`rounded-sm overflow-hidden ${i % 2 === 1 ? 'mt-5' : ''}`}>
                    <img src={src} alt="Campus life" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <SectionLabel>Campus Life</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739] mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                A Well Rounded<br />Learning Journey
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                At {schoolConfig.name}, education goes beyond textbooks. Our campus life offers a rich blend of academics, sports, arts, leadership, and community experiences that help students grow into confident, creative and responsible individuals.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {VALUES.map((v) => (
                  <div key={v.label} className="flex items-center gap-3">
                    <span className="text-2xl">{v.icon}</span>
                    <span className="text-sm font-bold text-[#0B1739]">{v.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <SectionLabel>Photo Gallery</SectionLabel>
            <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Explore Our School Life in Pictures
            </h2>
          </div>
          {/* Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {schoolConfig.galleryCategories.map((cat) => (
              <button key={cat} onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 text-xs font-bold rounded-full border transition-colors ${filter === cat ? 'bg-[#0B1739] text-white border-[#0B1739]' : 'border-gray-200 text-slate-600 hover:border-[#C8A45D] hover:text-[#C8A45D]'}`}>
                {cat}
              </button>
            ))}
          </div>
          {/* Masonry grid */}
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {filtered.map((img) => (
              <div key={img.id} onClick={() => setLightbox(img)} className="relative rounded-sm overflow-hidden break-inside-avoid cursor-pointer group">
                <img src={img.src} alt={img.alt} className="w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-[#0B1739]/0 group-hover:bg-[#0B1739]/40 transition-colors flex items-center justify-center">
                  <span className="text-white text-3xl opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <div className="relative max-w-4xl w-full">
            <img src={lightbox.src.replace('w=600', 'w=1200').replace('w=400', 'w=1200')} alt={lightbox.alt} className="w-full rounded-sm" />
            <button onClick={() => setLightbox(null)} className="absolute -top-10 right-0 text-white text-2xl hover:text-[#C8A45D]">✕</button>
          </div>
        </div>
      )}

      {/* Facilities */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div>
              <SectionLabel>Our Facilities</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                A Modern & Inspiring Campus
              </h2>
            </div>
            <div className="lg:col-span-2 grid grid-cols-3 sm:grid-cols-6 gap-3">
              {schoolConfig.facilities.map((f) => (
                <div key={f.id} className="flex flex-col items-center text-center group">
                  <div className="relative w-full aspect-square rounded-sm overflow-hidden mb-2">
                    <img src={f.image} alt={f.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <span className="text-xs font-bold text-[#0B1739] leading-tight">{f.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Student Activities */}
      <section id="activities" className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-[#0B1739] text-white p-8 rounded-sm">
              <SectionLabel>Student Activities</SectionLabel>
              <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Discover, Participate<br />and Grow
              </h2>
              <p className="text-slate-300 text-sm mb-6 leading-relaxed">
                A wide range of co-curricular activities that encourage creativity, fitness, leadership and teamwork.
              </p>
              <div className="space-y-3">
                {schoolConfig.campusLifeActivities.map((a) => (
                  <div key={a.title} className="flex items-center gap-3 text-sm">
                    <span className="text-xl">{a.icon}</span>
                    <span className="text-slate-200">{a.title}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link to="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
                  Explore Activities <FiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Upcoming Events */}
            <div>
              <SectionLabel>Upcoming Events</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739] mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                What's Happening at School
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {schoolConfig.events.map((ev) => (
                  <div key={ev.id} className="border border-gray-100 rounded-sm overflow-hidden hover:shadow-md hover:border-[#C8A45D] transition-all">
                    <div className="bg-[#0B1739] text-white text-center py-3">
                      <div className="text-xs font-bold text-[#C8A45D] uppercase tracking-widest">{ev.month}</div>
                      <div className="text-3xl font-bold">{ev.day}</div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-[#0B1739] text-sm mb-1">{ev.title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{ev.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/news" className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#C8A45D] hover:underline">
                View All Events <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-[#0B1739] text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Give Your Child a Brighter Future
          </h2>
          <p className="text-slate-300 mb-6 text-sm">Join {schoolConfig.name} and be part of a learning community that inspires excellence.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
              Apply for Admission <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 border border-white/40 text-white text-sm font-bold rounded-sm hover:bg-white/10 transition-colors">
              Admission Information
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default GalleryPage;
