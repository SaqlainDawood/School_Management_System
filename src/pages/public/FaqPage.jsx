import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiArrowRight, FiPlus, FiMinus } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SCHOOL_FAQS = [
  { q: 'What grade levels does the school offer?', a: 'Our demonstration academic structure spans Early Years (Ages 3–5), Primary School (Grades 1–5), Middle School (Grades 6–8), Secondary School (Grades 9–10), and Higher Secondary (Grades 11–12).' },
  { q: 'How do parents apply for admission?', a: 'Parents can review our four-step process on the Admissions page, prepare required documents, and contact the admissions office to arrange an assessment or campus tour.' },
  { q: 'What co-curricular activities are available?', a: 'Students participate in athletics, creative arts, student leadership, community service, educational trips, and music & performing arts.' },
  { q: 'How do students, parents, and teachers access their portals?', a: 'Authorized members of the school community can click Portal Login in the header or footer to sign in through the EduManage School Management System.' },
  { q: 'Can we schedule a campus tour before applying?', a: 'Yes. Prospective families are welcome to contact our admissions office through the Contact Us page to schedule a guided visit.' },
  { q: 'What documents are required during enrollment?', a: 'Typical documentation includes the completed inquiry form, student birth certificate, previous academic report cards, parent/guardian ID copy, and passport-size photographs.' },
];

const FaqPage = () => {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  const filtered = SCHOOL_FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <PublicSeo title={`Admissions & School FAQs — ${schoolConfig.name}`} description={`Frequently asked questions about admissions, academics, campus life, and portal access at ${schoolConfig.name}.`} />

      <section className="py-20 bg-[#0B1739] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">Help &amp; Information</p>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Admissions &amp; School FAQs
          </h1>
          <p className="text-white/80 text-base">Find answers to common questions from prospective parents and families.</p>
        </div>
      </section>

      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="relative">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQ"
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-sm text-sm text-[#0B1739] focus:outline-none focus:border-[#C8A45D]"
            />
          </div>

          <div className="space-y-3">
            {filtered.map((item, idx) => (
              <div key={item.q} className="bg-white border border-gray-100 rounded-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-[#0B1739] text-sm"
                >
                  {item.q}
                  {openIdx === idx ? <FiMinus className="w-4 h-4 text-[#C8A45D] shrink-0" /> : <FiPlus className="w-4 h-4 text-[#C8A45D] shrink-0" />}
                </button>
                {openIdx === idx && (
                  <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-gray-50 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-[#0B1739] text-white p-7 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Still have questions?</h2>
              <p className="text-xs text-slate-300 mt-1">Our admissions office is happy to assist your family.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link to="/contact" className="px-4 py-2.5 text-xs font-bold border border-white/40 rounded-sm hover:bg-white/10 transition-colors">
                Contact Us
              </Link>
              <Link to="/admissions" className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-[#C8A45D] rounded-sm hover:bg-[#b8923d] transition-colors">
                Admissions <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FaqPage;
