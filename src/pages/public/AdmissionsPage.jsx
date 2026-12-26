import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiDownload, FiPlus, FiMinus, FiBook, FiInfo } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const STEPS = [
  { num: '01', title: 'Explore Our School', desc: 'Learn about our academic programs, facilities, and school environment.', icon: '🏫' },
  { num: '02', title: 'Submit an Admission Inquiry', desc: "Share your child's details through our online inquiry form.", icon: '📝' },
  { num: '03', title: 'Meet the Admissions Team', desc: "Discuss your child's needs and learn more about our programs.", icon: '🤝' },
  { num: '04', title: 'Complete Enrollment', desc: "Submit the required documents and confirm your child's admission.", icon: '✅' },
];

const FAQS = [
  { q: 'What is the age requirement for admission?', a: 'Age requirements vary by grade level. Please refer to our Academic Programs section or contact the admissions team for detailed criteria.' },
  { q: 'Do you conduct an admission test?', a: 'A basic assessment may be conducted depending on the grade level. Our admissions team will guide you through the process.' },
  { q: 'When does the academic session begin?', a: 'The academic session typically begins in September. We also accept mid-year admissions subject to availability.' },
  { q: 'Can we visit the campus before applying?', a: 'Yes, campus visits and open house events are arranged throughout the year. Contact our admissions office to schedule a visit.' },
  { q: 'How will we know the admission decision?', a: 'You will be notified via email and phone within 5–7 working days after completing the admission process.' },
];

const AdmissionsPage = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({ studentName: '', parentName: '', email: '', phone: '', grade: '', session: '', message: '' });
  const [errors, setErrors] = useState({});
  const [demoNotice, setDemoNotice] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.studentName.trim()) next.studentName = 'Student name is required.';
    if (!form.parentName.trim()) next.parentName = 'Parent or guardian name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    if (!form.grade) next.grade = 'Please select a grade or program.';
    if (!form.session) next.session = 'Please select an academic session.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length === 0) {
      // Frontend-only phase: do not store data or show fake submission confirmation
      setDemoNotice(true);
    } else {
      setDemoNotice(false);
    }
  };

  return (
    <>
      <PublicSeo title={`Admissions — ${schoolConfig.name}`} description={`Begin your child's journey at ${schoolConfig.name}.`} />

      {/* Hero */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?w=1600&h=600&fit=crop" alt="Admissions" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/90 via-[#0B1739]/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>Admissions</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 max-w-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Begin Your Journey<br />With Us
          </h1>
          <p className="text-white/80 text-base max-w-lg mb-7">
            Join a vibrant learning community where academic excellence, character development, and lifelong opportunities come together for your child&apos;s bright future.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#inquiry-form" className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] text-white text-sm font-bold rounded-sm hover:bg-[#b8923d] transition-colors">
              Apply for Admission <FiArrowRight className="w-4 h-4" />
            </a>
            <a href="#process" className="inline-flex items-center gap-2 px-6 py-3 border border-white/50 text-white text-sm font-bold rounded-sm hover:bg-white/10 transition-colors">
              <FiDownload className="w-4 h-4" /> Admission Process
            </a>
          </div>
        </div>
      </section>

      {/* Process Intro */}
      <section className="py-14 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="grid grid-cols-2 gap-3">
              {[
                'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&h=280&fit=crop',
                'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=400&h=280&fit=crop',
              ].map((src, i) => (
                <div key={i} className={`rounded-sm overflow-hidden ${i === 1 ? 'mt-6' : ''}`}>
                  <img src={src} alt="School" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div>
              <SectionLabel>Admissions at {schoolConfig.name.split(' ')[0]}</SectionLabel>
              <h2 className="text-3xl font-bold text-[#0B1739] mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                A Simple, Supportive<br />Admission Process
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We make the admission experience clear, transparent, and welcoming for families. Our team is here to guide you at every step.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Steps */}
      <section id="process" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <SectionLabel>How to Apply</SectionLabel>
            <h2 className="text-3xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Our Admission Process
            </h2>
            <p className="text-slate-500 mt-2 text-sm">A straightforward four-step journey to help you join our school community.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <div key={s.num} className="flex flex-col items-center text-center relative">
                {i < STEPS.length - 1 && <div className="hidden lg:block absolute top-8 left-1/2 w-full h-px border-t-2 border-dashed border-[#C8A45D]/40" />}
                <div className="w-16 h-16 rounded-full bg-[#FAF9F6] border-2 border-[#C8A45D] flex items-center justify-center text-2xl mb-3 relative z-10">
                  {s.icon}
                </div>
                <span className="text-xs font-bold text-[#C8A45D] mb-1">{s.num}</span>
                <h3 className="font-bold text-[#0B1739] text-sm mb-2">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility & Documents */}
      <section className="py-14 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#0B1739] text-white p-7 rounded-sm">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span className="text-[#C8A45D]">👥</span> Eligibility</h3>
              {['Age-appropriate for the selected grade level.', 'Previous academic records (if applicable).', 'A basic assessment or interaction (as per grade level).', 'Parent or guardian commitment to school policies.'].map((e) => (
                <div key={e} className="flex items-start gap-2 text-sm text-slate-200 mb-2.5">
                  <FiCheckCircle className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" /> {e}
                </div>
              ))}
            </div>
            <div className="bg-white border border-gray-100 p-7 rounded-sm">
              <h3 className="font-bold text-lg text-[#0B1739] mb-4 flex items-center gap-2"><span>📄</span> Required Documents</h3>
              {['Completed admission inquiry form.', "Copy of the student's birth certificate or age proof.", 'Previous school report card (if applicable).', 'Parent/guardian CNIC or passport copy.', 'Two recent passport-size photographs.'].map((d) => (
                <div key={d} className="flex items-start gap-2 text-sm text-slate-600 mb-2.5">
                  <FiCheckCircle className="w-4 h-4 text-[#C8A45D] mt-0.5 shrink-0" /> {d}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <SectionLabel>Programs</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Our Academic Programs
              </h2>
              <p className="text-sm text-slate-500 mt-1">A well-structured learning journey for every stage of your child&apos;s growth.</p>
            </div>
            <Link to="/academics" className="text-sm font-bold text-[#C8A45D] hover:underline hidden sm:flex items-center gap-1">
              View All Programs <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {schoolConfig.programs.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/academics/${p.title.toLowerCase().replace(/\s+/g, '-')}`}
                className="rounded-sm overflow-hidden border border-gray-100 hover:shadow-md hover:border-[#C8A45D] transition-all block"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 w-7 h-7 rounded-full bg-[#C8A45D] flex items-center justify-center">
                    <FiBook className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[#0B1739] text-sm">{p.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs + Form */}
      <section className="py-14 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* FAQs */}
            <div>
              <SectionLabel>FAQs</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739] mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Admissions FAQs
              </h2>
              <div className="space-y-3">
                {FAQS.map((faq, i) => (
                  <div key={i} className="bg-white border border-gray-100 rounded-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between p-4 text-left font-semibold text-[#0B1739] text-sm"
                    >
                      {faq.q}
                      {openFaq === i ? <FiMinus className="w-4 h-4 text-[#C8A45D] shrink-0" /> : <FiPlus className="w-4 h-4 text-[#C8A45D] shrink-0" />}
                    </button>
                    {openFaq === i && (
                      <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-gray-50 pt-3">{faq.a}</div>
                    )}
                  </div>
                ))}
              </div>
              <Link to="/faq" className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#C8A45D] hover:underline">
                View All FAQs <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Inquiry Form */}
            <div id="inquiry-form" className="bg-[#0B1739] text-white p-7 rounded-sm">
              <h3 className="text-xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Admission Inquiry</h3>
              <p className="text-slate-300 text-sm mb-5">Share your child&apos;s details and our admissions team will review your inquiry once online submissions are enabled.</p>

              {demoNotice && (
                <div className="mb-5 p-4 rounded-sm bg-[#C8A45D]/15 border border-[#C8A45D]/50 text-xs text-slate-100 flex items-start gap-2.5">
                  <FiInfo className="w-4 h-4 text-[#C8A45D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#C8A45D] mb-0.5">Frontend Demonstration Mode</p>
                    <p>All fields passed frontend validation. Live inquiry submission will be enabled after backend integration is connected.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Student Name <span className="text-[#C8A45D]">*</span></label>
                    <input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} placeholder="Enter student's full name" className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A45D]" />
                    {errors.studentName && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.studentName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Parent / Guardian Name <span className="text-[#C8A45D]">*</span></label>
                    <input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} placeholder="Enter parent/guardian name" className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A45D]" />
                    {errors.parentName && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.parentName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address <span className="text-[#C8A45D]">*</span></label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A45D]" />
                    {errors.email && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number <span className="text-[#C8A45D]">*</span></label>
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 123-4567" className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A45D]" />
                    {errors.phone && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Interested Grade or Class <span className="text-[#C8A45D]">*</span></label>
                    <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white focus:outline-none focus:border-[#C8A45D]">
                      <option value="" className="bg-[#0B1739]">Select grade or class</option>
                      {schoolConfig.programs.map((p) => <option key={p.id} value={p.title} className="bg-[#0B1739]">{p.title}</option>)}
                    </select>
                    {errors.grade && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.grade}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Session <span className="text-[#C8A45D]">*</span></label>
                    <select value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white focus:outline-none focus:border-[#C8A45D]">
                      <option value="" className="bg-[#0B1739]">Select academic session</option>
                      <option className="bg-[#0B1739]">2026–2027</option>
                      <option className="bg-[#0B1739]">2027–2028</option>
                    </select>
                    {errors.session && <p className="text-[11px] text-[#C8A45D] mt-1">{errors.session}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Additional Message</label>
                  <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write any specific questions or requirements..." className="w-full px-3 py-2.5 text-sm bg-white/10 border border-white/20 rounded-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C8A45D] resize-none" />
                </div>
                <p className="text-xs text-slate-400">Frontend preview only — online submission will be activated in backend phase.</p>
                <button type="submit" className="w-full py-3 bg-[#C8A45D] text-white font-bold text-sm rounded-sm hover:bg-[#b8923d] transition-colors flex items-center justify-center gap-2">
                  Validate Admission Inquiry <FiArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AdmissionsPage;
