import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiX, FiZoomIn } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const GalleryPage = () => {
  const [filter, setFilter] = useState('All Photos');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const filtered = schoolConfig.gallery.filter(
    (img) => filter === 'All Photos' || img.cat === filter
  );

  const activeImage = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  const prevImage = (e) => {
    e.stopPropagation();
    setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length);
  };

  const nextImage = (e) => {
    e.stopPropagation();
    setLightboxIdx((i) => (i + 1) % filtered.length);
  };

  return (
    <>
      <PublicSeo title={`Photo Gallery — ${schoolConfig.name}`} description={`Explore campus, classroom, sports, laboratory, and event photography from ${schoolConfig.name}.`} />

      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1600&h=600&fit=crop" alt="School Gallery" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/75 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>Photo Gallery</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Explore Our School Life in Pictures
          </h1>
          <p className="text-white/80 max-w-lg">Moments from classrooms, laboratories, athletic grounds, and school celebrations (illustrative photography).</p>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {schoolConfig.galleryCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFilter(cat);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 text-xs font-bold rounded-full border transition-colors ${
                  filter === cat
                    ? 'bg-[#0B1739] text-white border-[#0B1739]'
                    : 'bg-white border-gray-200 text-slate-600 hover:border-[#C8A45D] hover:text-[#C8A45D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Masonry Grid */}
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {filtered.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="relative w-full text-left rounded-sm overflow-hidden break-inside-avoid group block bg-white shadow-sm"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-[#0B1739]/0 group-hover:bg-[#0B1739]/45 transition-colors flex flex-col items-center justify-center p-3">
                  <FiZoomIn className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity mb-1" />
                  <span className="text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">{img.cat}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {activeImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <FiX className="w-5 h-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <FiChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <FiChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage.src.replace('w=600', 'w=1200').replace('w=400', 'w=1200')}
              alt={activeImage.alt}
              className="w-full max-h-[80vh] object-contain rounded-sm"
            />
            <p className="text-center text-sm text-white/80 mt-3">
              {activeImage.alt} — <span className="text-[#C8A45D] font-semibold">{activeImage.cat}</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default GalleryPage;
