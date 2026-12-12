import React, { useState, useRef, useEffect } from 'react';
import {
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiShield,
  FiUsers,
} from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { submitPublicForm } from '../../components/public/PublicFormService';

const DemoRequestPage = () => {
  const loadedAtRef = useRef(0);
  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);
  const [formData, setFormData] = useState({
    fullName: '',
    schoolName: '',
    email: '',
    phone: '',
    studentCount: '',
    designation: '',
    requirements: '',
    website: '', // honeypot field
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!formData.schoolName.trim() || formData.schoolName.trim().length < 2) {
      next.schoolName = 'Please enter your school or institution name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!formData.studentCount.trim()) {
      next.studentCount = 'Please select or enter approximate student count.';
    }
    if (!formData.designation.trim()) {
      next.designation = 'Please enter your role or designation.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitResult(null);

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    const result = await submitPublicForm({
      formType: 'demo',
      payload: {
        fullName: formData.fullName.trim(),
        schoolName: formData.schoolName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        studentCount: formData.studentCount.trim(),
        designation: formData.designation.trim(),
        requirements: formData.requirements.trim(),
      },
      honeypot: formData.website,
      loadedAt: loadedAtRef.current,
    });
    setSubmitting(false);
    setSubmitResult(result);

    if (result.success) {
      setFormData({
        fullName: '',
        schoolName: '',
        email: '',
        phone: '',
        studentCount: '',
        designation: '',
        requirements: '',
        website: '',
      });
    }
  };

  return (
    <>
      <PublicSeo
        title="Request a Demo"
        description="Request a personalized walkthrough of the EduManage School Management System for your institution."
      />

      <section className="py-14 lg:py-20 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Info */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/50">
                Personalized Walkthrough
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Request a Demo of EduManage
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                See how EduManage organizes student admissions, faculty workflows, attendance, timetables, examinations, and fee vouchers in one unified system.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <FiCalendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Tailored Walkthrough
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      We review your student count and operational needs before demonstrating relevant portals.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <FiUsers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Multi-Role Portal Review
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Walk through Admin, Teacher, Student, Parent, Coordinator, and Examination interfaces.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <FiShield className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Onboarding Guidance
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Learn how classes, sections, subjects, and user accounts are structured during setup.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#111C33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                Institution Details
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Fields marked with * are required.
              </p>

              {submitResult && (
                <div
                  role="alert"
                  className={`mb-6 p-4 rounded-xl border flex items-start gap-3 text-sm ${
                    submitResult.success
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {submitResult.success ? (
                    <FiCheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  ) : (
                    <FiAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  )}
                  <span>{submitResult.success ? submitResult.message : submitResult.error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="demo-website">Website</label>
                  <input
                    id="demo-website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-fullName" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="demo-fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Ayesha Khan"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="demo-schoolName" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      School Name *
                    </label>
                    <input
                      id="demo-schoolName"
                      name="schoolName"
                      type="text"
                      value={formData.schoolName}
                      onChange={handleChange}
                      placeholder="e.g. Horizon Grammar School"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.schoolName && <p className="text-xs text-rose-500 mt-1">{errors.schoolName}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="demo-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@school.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="demo-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="demo-phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+92 300 0000000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-studentCount" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Number of Students *
                    </label>
                    <select
                      id="demo-studentCount"
                      name="studentCount"
                      value={formData.studentCount}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Select range...</option>
                      <option value="Under 250">Under 250</option>
                      <option value="250 - 500">250 - 500</option>
                      <option value="500 - 1,000">500 - 1,000</option>
                      <option value="1,000 - 2,500">1,000 - 2,500</option>
                      <option value="2,500+">2,500+</option>
                    </select>
                    {errors.studentCount && <p className="text-xs text-rose-500 mt-1">{errors.studentCount}</p>}
                  </div>

                  <div>
                    <label htmlFor="demo-designation" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Designation *
                    </label>
                    <input
                      id="demo-designation"
                      name="designation"
                      type="text"
                      value={formData.designation}
                      onChange={handleChange}
                      placeholder="e.g. Principal, School Owner, IT Admin"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.designation && <p className="text-xs text-rose-500 mt-1">{errors.designation}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="demo-requirements" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Additional Requirements
                  </label>
                  <textarea
                    id="demo-requirements"
                    name="requirements"
                    rows={4}
                    value={formData.requirements}
                    onChange={handleChange}
                    placeholder="Share any specific portals, workflows, or timeline goals you would like to discuss..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1629] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5] hover:opacity-95 disabled:opacity-60 shadow-md transition-all"
                >
                  <FiSend className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Request...' : 'Submit Demo Request'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default DemoRequestPage;
