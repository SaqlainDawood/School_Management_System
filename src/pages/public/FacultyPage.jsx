import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const FacultyPage = () => {
  const departments = ['All Departments', ...Array.from(new Set(schoolConfig.faculty.map((f) => f.dept)))];
  const [selectedDept, setSelectedDept] = useState('All Departments');

  const filtered = schoolConfig.faculty.filter(
    (f) => selectedDept === 'All Departments' || f.dept === selectedDept
  );

  return (
    <>
      <PublicSeo title={`Faculty Directory — ${schoolConfig.name}`} description={`Meet our dedicated educators across academic departments at ${schoolConfig.name}.`} />

      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&h=600&fit=crop" alt="Faculty" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/75 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>Our Faculty</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Experienced &amp; Dedicated Educators
          </h1>
          <p className="text-white/80 max-w-lg">Demonstration faculty profiles showcasing department structure and academic qualifications.</p>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Department Filter */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-4 py-2 text-xs font-bold rounded-full border transition-colors ${
                  selectedDept === dept
                    ? 'bg-[#0B1739] text-white border-[#0B1739]'
                    : 'bg-white border-gray-200 text-slate-600 hover:border-[#C8A45D] hover:text-[#C8A45D]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((f) => (
              <div key={f.id} className="bg-white rounded-sm border border-gray-100 p-6 text-center hover:shadow-lg hover:border-[#C8A45D] transition-all">
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 border-2 border-[#C8A45D]/40">
                  <img src={f.image} alt={f.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <h2 className="text-lg font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  {f.name}
                </h2>
                <p className="text-xs font-bold text-[#C8A45D] uppercase tracking-wider mt-1">{f.dept}</p>
                <p className="text-xs text-slate-500 mt-1.5">{f.qualification}</p>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  Dedicated to mentoring students with engaging classroom instruction and academic guidance.
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link to="/admissions" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
              Explore Admissions <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default FacultyPage;
