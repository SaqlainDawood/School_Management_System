import React, { useState } from 'react';
import { FiPhone, FiMail, FiMapPin, FiClock, FiArrowRight, FiInfo } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A45D] mb-2">{children}</p>
);

const ContactPage = () => {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [demoNotice, setDemoNotice] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.';
    if (!form.subject.trim()) next.subject = 'Please select or enter a subject.';
    if (!form.message.trim() || form.message.trim().length < 10) next.message = 'Please enter a message of at least 10 characters.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length === 0) {
      // Frontend-only phase: no backend call or fake submission success
      setDemoNotice(true);
    } else {
      setDemoNotice(false);
    }
  };

  return (
    <>
      <PublicSeo title={`Contact Us — ${schoolConfig.name}`} description={`Contact ${schoolConfig.name} admissions and administration offices.`} />

      {/* Hero */}
      <section className="py-20 bg-[#0B1739] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionLabel>Contact Us</SectionLabel>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Get in Touch With Our School
          </h1>
          <p className="text-white/80 max-w-xl text-base">
            We welcome inquiries from prospective parents, students, and community members. Reach our admissions or main office using the details below.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Contact Info + Map Placeholder */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-7 rounded-sm border border-gray-100 space-y-5">
                <h2 className="text-2xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  School Office Information
                </h2>
                <div className="space-y-4 text-sm text-slate-600">
                  {schoolConfig.contact.address && (
                    <div className="flex items-start gap-3">
                      <FiMapPin className="w-4 h-4 text-[#C8A45D] mt-1 shrink-0" />
                      <div>
                        <p className="font-bold text-[#0B1739]">Campus Address (Configurable)</p>
                        <p>{schoolConfig.contact.address}</p>
                      </div>
                    </div>
                  )}
                  {schoolConfig.contact.phone && (
                    <div className="flex items-start gap-3">
                      <FiPhone className="w-4 h-4 text-[#C8A45D] mt-1 shrink-0" />
                      <div>
                        <p className="font-bold text-[#0B1739]">Telephone</p>
                        <p>{schoolConfig.contact.phone}</p>
                      </div>
                    </div>
                  )}
                  {schoolConfig.contact.email && (
                    <div className="flex items-start gap-3">
                      <FiMail className="w-4 h-4 text-[#C8A45D] mt-1 shrink-0" />
                      <div>
                        <p className="font-bold text-[#0B1739]">General &amp; Admissions Email</p>
                        <p>{schoolConfig.contact.email}</p>
                        {schoolConfig.contact.admissionsEmail && <p>{schoolConfig.contact.admissionsEmail}</p>}
                      </div>
                    </div>
                  )}
                  {schoolConfig.contact.officeHours && (
                    <div className="flex items-start gap-3">
                      <FiClock className="w-4 h-4 text-[#C8A45D] mt-1 shrink-0" />
                      <div>
                        <p className="font-bold text-[#0B1739]">Office Hours</p>
                        <p>{schoolConfig.contact.officeHours}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="bg-white p-6 rounded-sm border border-gray-100">
                <SectionLabel>Campus Location</SectionLabel>
                <div className="aspect-[16/10] rounded-sm bg-[#0B1739]/5 border border-dashed border-[#C8A45D]/50 flex flex-col items-center justify-center text-center p-6">
                  <FiMapPin className="w-8 h-8 text-[#C8A45D] mb-2" />
                  <p className="text-sm font-bold text-[#0B1739]">Campus Map Placeholder</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Interactive campus map will appear here once the school&apos;s verified coordinates are configured.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Inquiry Form */}
            <div className="lg:col-span-7 bg-white p-8 rounded-sm border border-gray-100">
              <SectionLabel>Send a Message</SectionLabel>
              <h2 className="text-2xl font-bold text-[#0B1739] mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Contact Inquiry Form
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Fill out the form below to test inquiry validation. Online submission will be connected in the backend phase.
              </p>

              {demoNotice && (
                <div className="mb-6 p-4 rounded-sm bg-[#FAF9F6] border border-[#C8A45D] text-xs text-[#0B1739] flex items-start gap-2.5">
                  <FiInfo className="w-4 h-4 text-[#C8A45D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Frontend Demonstration Mode</p>
                    <p className="text-slate-600 mt-0.5">
                      Your message passed frontend validation. Live form delivery is disabled until backend integration is enabled.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0B1739] mb-1">Full Name <span className="text-[#C8A45D]">*</span></label>
                    <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Enter your full name" className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-sm focus:outline-none focus:border-[#C8A45D]" />
                    {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B1739] mb-1">Email Address <span className="text-[#C8A45D]">*</span></label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-sm focus:outline-none focus:border-[#C8A45D]" />
                    {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B1739] mb-1">Phone Number</label>
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 123-4567" className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-sm focus:outline-none focus:border-[#C8A45D]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B1739] mb-1">Subject <span className="text-[#C8A45D]">*</span></label>
                    <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Admissions / General Inquiry" className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-sm focus:outline-none focus:border-[#C8A45D]" />
                    {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B1739] mb-1">Message <span className="text-[#C8A45D]">*</span></label>
                  <textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write your message..." className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-sm focus:outline-none focus:border-[#C8A45D] resize-none" />
                  {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message}</p>}
                </div>
                <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B1739] text-white text-sm font-bold rounded-sm hover:bg-[#162660] transition-colors">
                  Validate Inquiry <FiArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
