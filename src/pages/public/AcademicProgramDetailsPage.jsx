import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const PROGRAM_DETAILS = {
  'early-years': {
    highlights: ['Play-based literacy & numeracy', 'Sensory & motor skill development', 'Caring, low student-teacher ratio', 'Creative arts, storytelling & music'],
    curriculum: 'Our Early Years program nurtures curiosity in a safe, joyful classroom environment designed for young learners.',
  },
  'primary-school': {
    highlights: ['Core English, Mathematics & Science', 'Project-based discovery learning', 'Reading fluency & communication skills', 'Character education & teamwork'],
    curriculum: 'Primary School builds strong academic foundations while encouraging critical thinking, curiosity, and confidence.',
  },
  'middle-school': {
    highlights: ['Subject-specialist instruction', 'Laboratory science & computing', 'Debate, athletics & student clubs', 'Structured study & research habits'],
    curriculum: 'Middle School guides students through deeper subject exploration, analytical thinking, and personal responsibility.',
  },
  'secondary-school': {
    highlights: ['Rigorous board & assessment readiness', 'Advanced sciences, math & humanities', 'Academic mentoring & career awareness', 'Leadership & co-curricular balance'],
    curriculum: 'Secondary School develops strong subject mastery, examination discipline, and real-world problem-solving skills.',
  },
  'higher-secondary': {
    highlights: ['Pre-university academic pathways', 'Focused subject streams & lab research', 'University & career guidance', 'Independent study & leadership'],
    curriculum: 'Higher Secondary prepares young adults for higher education, competitive pathways, and responsible leadership.',
  },
};

const AcademicProgramDetailsPage = () => {
  const { slug } = useParams();
  const program =
    schoolConfig.programs.find(
      (p) => p.title.toLowerCase().replace(/\s+/g, '-') === slug
    ) || schoolConfig.programs[0];

  const extra = PROGRAM_DETAILS[slug] || PROGRAM_DETAILS['early-years'];

  return (
    <>
      <PublicSeo title={`${program.title} — ${schoolConfig.name}`} description={program.desc} />

      <section className="relative py-20 bg-[#0B1739] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <img src={program.image} alt={program.title} className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/academics" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-4 hover:underline">
            <FiArrowLeft className="w-3.5 h-3.5" /> Back to Academics
          </Link>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{program.grades} (Demonstration)</p>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            {program.title}
          </h1>
          <p className="text-white/80 max-w-xl text-base">{program.desc}</p>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-sm overflow-hidden shadow-md aspect-[16/10]">
                <img src={program.image} alt={program.title} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D]">Program Overview</p>
              <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Curriculum &amp; Learning Focus
              </h2>
              <p className="text-slate-600 leading-relaxed">{extra.curriculum}</p>
              <div className="space-y-2.5 pt-2">
                {extra.highlights.map((h) => (
                  <div key={h} className="flex items-center gap-2.5 text-sm text-[#0B1739] font-medium">
                    <FiCheckCircle className="w-4 h-4 text-[#C8A45D] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 flex flex-wrap gap-3">
                <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
                  Apply for {program.title} <FiArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 border border-[#0B1739] text-[#0B1739] text-sm font-bold rounded-sm hover:bg-[#0B1739] hover:text-white transition-colors">
                  Ask Admissions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AcademicProgramDetailsPage;
