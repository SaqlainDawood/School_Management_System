import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowLeft } from 'react-icons/fi';

const SLIDES = [
  {
    id: 1,
    headline: 'Inspiring Minds.',
    headlineGold: 'Shaping Futures.',
    sub: 'A nurturing learning environment where academic excellence, creativity, character, and personal growth come together.',
    bg: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1600&h=900&fit=crop',
    cta1: 'Explore Admissions',
    cta2: 'Discover Our School',
  },
  {
    id: 2,
    headline: 'Where Learning',
    headlineGold: 'Meets Excellence.',
    sub: 'Our world-class curriculum, dedicated faculty, and modern facilities empower every student to achieve their very best.',
    bg: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=1600&h=900&fit=crop',
    cta1: 'Explore Admissions',
    cta2: 'Discover Our School',
  },
  {
    id: 3,
    headline: "Building Tomorrow's",
    headlineGold: 'Leaders, Today.',
    sub: 'Through academics, sports, arts, and leadership, we shape confident, compassionate, and responsible global citizens.',
    bg: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&h=900&fit=crop',
    cta1: 'Explore Admissions',
    cta2: 'Discover Our School',
  },
];

const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const go = useCallback((idx) => {
    if (animating) return;
    setAnimating(true);
    setCurrent(idx);
    setTimeout(() => setAnimating(false), 700);
  }, [animating]);

  const next = useCallback(() => {
    go((current + 1) % SLIDES.length);
  }, [current, go]);

  const prev = () => go((current - 1 + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [next]);

  const slide = SLIDES[current];

  return (
    <section className="relative w-full h-[88vh] min-h-[560px] overflow-hidden">
      {/* Background images */}
      {SLIDES.map((s, i) => (
        <div key={s.id} className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
          <img src={s.bg} alt="" className="w-full h-full object-cover object-center" loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/85 via-[#0B1739]/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1739]/50 via-transparent to-transparent" />

      {/* School label */}
      <div className="absolute top-8 left-0 right-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D]">EduManage International School</span>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 w-full">
          <div className="max-w-2xl">
            <h1
              key={current}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", animation: 'fadeSlideUp 0.6s ease-out' }}
            >
              {slide.headline}<br />
              <span className="text-[#C8A45D] italic">{slide.headlineGold}</span>
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed mb-8 max-w-lg" style={{ animation: 'fadeSlideUp 0.7s ease-out' }}>
              {slide.sub}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors shadow-lg">
                {slide.cta1} <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-2 px-6 py-3 bg-white/15 backdrop-blur-sm border border-white/40 text-white text-sm font-bold rounded-sm hover:bg-white/25 transition-colors">
                {slide.cta2}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm text-white flex items-center justify-center transition-colors z-20">
        <FiArrowLeft className="w-5 h-5" />
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm text-white flex items-center justify-center transition-colors z-20">
        <FiArrowRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => go(i)} className={`rounded-full transition-all ${i === current ? 'w-7 h-2.5 bg-[#C8A45D]' : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/80'}`} />
        ))}
      </div>

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};

export default HeroCarousel;
