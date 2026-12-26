import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiEdit2, FiArrowLeft, FiMail, FiPhone, FiUser, FiAward, FiBriefcase, FiLayers, FiLock, FiFileText,
  FiExternalLink, FiStar, FiAlertTriangle, FiEye, FiEyeOff, FiHeart, FiMapPin, FiBook, FiCalendar,
} from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import { formatDate, formatAddress, getInitials } from '../../utils/helpers';
import api from '../../utils/api';

const STATUS_STYLES = {
  active: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60',
  inactive: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  on_leave: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60',
  terminated: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/60',
};
const STATUS_LABELS = { active: 'Active', inactive: 'Inactive', on_leave: 'On Leave', terminated: 'Terminated' };
const DOC_LABELS = {
  cv: 'CV / Resume', certificate: 'Educational Certificate', professional_certification: 'Professional Certification',
  experience_letter: 'Experience Letter', other: 'Document',
};

const Section = ({ icon: Icon, title, children, aside }) => (
  <section className="card p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
      <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
        <Icon className="text-indigo-600 dark:text-indigo-400" /> {title}
      </h2>
      {aside}
    </div>
    {children}
  </section>
);

const Field = ({ label, value, mono = false }) => (
  <div className="min-w-0">
    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</dt>
    <dd className={`mt-0.5 text-sm break-words ${mono ? 'font-mono' : ''} ${value ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500 italic'}`}>
      {value || 'Not Provided'}
    </dd>
  </div>
);

const Grid = ({ children }) => <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4">{children}</dl>;

const SummaryCard = ({ icon: Icon, label, value, tone }) => (
  <div className="card p-4 flex items-center gap-3">
    <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tone}`}><Icon className="text-lg" /></span>
    <div className="min-w-0">
      <p className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">{value}</p>
      <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  </div>
);

const maskAccount = (n) => (n && n.length > 4 ? `${'•'.repeat(n.length - 4)}${n.slice(-4)}` : n);

const TeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAccount, setShowAccount] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/teachers/${id}/profile`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load the teacher profile');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading profile">
        <div className="card p-6 h-44 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <div key={i} className="card h-20 animate-pulse" />)}</div>
        <div className="card p-6 h-64 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="card p-8 text-center max-w-xl mx-auto">
        <FiAlertTriangle className="mx-auto text-3xl text-rose-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Could not load this profile</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error || 'Teacher not found'}</p>
        <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
          <Button variant="primary" onClick={load}>Try again</Button>
          <Button variant="secondary" icon={FiArrowLeft} onClick={() => navigate('/admin/teachers')}>Back to Teacher Directory</Button>
        </div>
      </div>
    );
  }

  const { teacher: t, assignments, summary, permissions } = data;
  const canSee = permissions.canViewSensitive;
  const address = formatAddress(t.address);
  const q = t.qualification;
  const qualificationText = [q.level, q.degree].filter(Boolean).join(' - ');

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <PageHeader
        title="Teacher Profile"
        subtitle="Complete faculty record, employment details and academic assignments."
        breadcrumbs={[{ label: 'Teachers', to: '/admin/teachers' }, { label: t.name }]}
      />

      {/* Header */}
      <div className="card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="w-28 h-28 rounded-full overflow-hidden flex-shrink-0 mx-auto md:mx-0 bg-indigo-50 dark:bg-indigo-950/50 border-4 border-white dark:border-slate-800 shadow flex items-center justify-center">
            {t.avatar ? (
              <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">{getInitials(t.name)}</span>
            )}
          </div>

          <div className="flex-1 min-w-0 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">{t.name}</h2>
              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_STYLES[t.status] || STATUS_STYLES.inactive}`}>
                {STATUS_LABELS[t.status] || t.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {[t.designation, t.department].filter(Boolean).join(' · ') || 'Designation not provided'}
            </p>
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-2 text-sm text-left">
              <div className="flex items-center gap-2 min-w-0"><FiUser className="text-slate-400 flex-shrink-0" /><span className="font-mono truncate">{t.teacherId}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiMail className="text-slate-400 flex-shrink-0" /><span className="truncate">{t.email || 'Not Provided'}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiPhone className="text-slate-400 flex-shrink-0" /><span className="truncate">{t.phone || 'Not Provided'}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiCalendar className="text-slate-400 flex-shrink-0" /><span className="truncate">Joined {t.joinDate ? formatDate(t.joinDate) : 'Not Provided'}</span></div>
            </dl>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0">
            {permissions.canEdit && (
              <Button variant="primary" icon={FiEdit2} onClick={() => navigate(`/admin/teachers/${t._id}/edit`)}>Edit Teacher</Button>
            )}
            <Button variant="secondary" icon={FiArrowLeft} onClick={() => navigate('/admin/teachers')}>Back to Directory</Button>
          </div>
        </div>
      </div>

      {/* Summary (all values come from the database) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard icon={FiLayers} label="Total Classes" value={summary.totalClasses} tone="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300" />
        <SummaryCard icon={FiBook} label="Assigned Subjects" value={summary.totalSubjects} tone="bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-300" />
        <SummaryCard icon={FiAward} label="Experience" value={`${summary.experienceYears} yr${Number(summary.experienceYears) === 1 ? '' : 's'}`} tone="bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300" />
        <SummaryCard icon={FiBriefcase} label="Employment" value={STATUS_LABELS[summary.status] || summary.status} tone="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Section icon={FiUser} title="Personal Information">
          <Grid>
            <Field label="Full Name" value={t.name} />
            <Field label="Email" value={t.email} />
            <Field label="Date of Birth" value={t.dateOfBirth && formatDate(t.dateOfBirth)} />
            <Field label="Gender" value={t.gender && t.gender.charAt(0).toUpperCase() + t.gender.slice(1)} />
            <Field label="Phone" value={t.phone} />
            <div className="sm:col-span-2 xl:col-span-3 flex items-start gap-2">
              <FiMapPin className="mt-1 text-slate-400 flex-shrink-0" />
              <Field label="Residential Address" value={address} />
            </div>
          </Grid>
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3"><FiHeart /> Emergency Contact</p>
            <Grid>
              <Field label="Name" value={t.emergencyContact.name} />
              <Field label="Relationship" value={t.emergencyContact.relation} />
              <Field label="Phone" value={t.emergencyContact.phone} />
            </Grid>
          </div>
        </Section>

        <Section icon={FiAward} title="Professional Information">
          <Grid>
            <Field label="Highest Qualification" value={qualificationText} />
            <Field label="Institution" value={q.institution} />
            <Field label="Graduation Year" value={q.graduationYear} />
            <Field label="Specialization" value={t.specialization} />
            <Field label="Total Experience" value={`${t.experience.years} year${Number(t.experience.years) === 1 ? '' : 's'}`} />
            <Field label="Previous Institution" value={t.experience.previousInstitution} />
            <div className="sm:col-span-2 xl:col-span-3"><Field label="Experience Details" value={t.experience.details} /></div>
          </Grid>
          {canSee && (
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3"><FiFileText /> Professional Documents</p>
              {t.documents?.length ? (
                <ul className="space-y-2">
                  {t.documents.map((d) => (
                    <li key={d._id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm">
                      <span className="flex items-center gap-2 min-w-0">
                        <FiFileText className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                        <span className="min-w-0">
                          <span className="block truncate text-slate-900 dark:text-slate-100">{d.name}</span>
                          <span className="block text-[11px] text-slate-500">{DOC_LABELS[d.type] || 'Document'}{d.uploadDate ? ` · ${formatDate(d.uploadDate)}` : ''}</span>
                        </span>
                      </span>
                      <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex-shrink-0">
                        <FiExternalLink /> Open
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm italic text-slate-400">No documents uploaded</p>
              )}
            </div>
          )}
        </Section>

        <Section icon={FiBriefcase} title="Employment Information">
          <Grid>
            <Field label="Teacher ID" value={t.teacherId} mono />
            <Field label="Joining Date" value={t.joinDate && formatDate(t.joinDate)} />
            <Field label="Department" value={t.department} />
            <Field label="Designation" value={t.designation} />
            <Field label="Employment Status" value={STATUS_LABELS[t.status] || t.status} />
            {canSee && (
              <>
                <Field label="Salary" value={t.salary?.amount ? `${t.salary.currency} ${Number(t.salary.amount).toLocaleString()}` : ''} />
                <Field label="Last Payment Date" value={t.salary?.paymentDate && formatDate(t.salary.paymentDate)} />
              </>
            )}
          </Grid>
          {!canSee && (
            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"><FiLock /> Salary information is visible to administrators only.</p>
          )}
        </Section>

        {canSee && (
          <Section
            icon={FiLock} title="Bank Information"
            aside={
              <button type="button" onClick={() => setShowAccount((s) => !s)} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                {showAccount ? <><FiEyeOff /> Hide</> : <><FiEye /> Reveal</>}
              </button>
            }
          >
            <Grid>
              <Field label="Bank Name" value={t.bankInfo?.bankName} />
              <Field label="Account Number" value={showAccount ? t.bankInfo?.accountNumber : maskAccount(t.bankInfo?.accountNumber)} mono />
              <Field label="Routing / Branch" value={t.bankInfo?.routingNumber} />
            </Grid>
            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"><FiLock /> Visible to administrators only.</p>
          </Section>
        )}
      </div>

      <Section icon={FiLayers} title="Academic Assignments">
        {assignments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
            <FiLayers className="mx-auto text-3xl text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">No classes or subjects assigned</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Use Edit Teacher → Academic Assignments to assign classes and subjects.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
            {assignments.map((a) => (
              <div key={a.classId} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#111827]/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{a.className}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{a.classCode} · {a.academicYear}</p>
                  </div>
                  {a.isClassTeacher && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 flex-shrink-0">
                      <FiStar /> Class Teacher
                    </span>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.subjects.length === 0 ? (
                    <span className="text-xs italic text-slate-400">No subjects assigned in this class</span>
                  ) : a.subjects.map((s) => (
                    <span key={s.subjectId} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50">
                      {s.name}{s.code && <span className="text-indigo-400">{s.code}</span>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </motion.div>
  );
};

export default TeacherProfile;
