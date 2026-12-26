import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiEdit2, FiArrowLeft, FiMail, FiPhone, FiHash, FiUser, FiUsers, FiBook, FiLayers, FiHeart, FiAlertTriangle,
} from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import StatusBadge from '../../components/common/StatusBadge';
import StudentEditModal from '../../components/students/StudentEditModal';
import { studentAddress, studentStatusVariant } from '../../components/students/studentHelpers';
import { formatDate, formatAddress, getInitials, getStatusLabel } from '../../utils/helpers';
import api from '../../utils/api';

// Same card, field and grid styling as the Teacher Profile page
const Section = ({ icon: Icon, title, children }) => (
  <section className="card p-5 sm:p-6">
    <h2 className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
      <Icon className="text-indigo-600 dark:text-indigo-400" /> {title}
    </h2>
    <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4">{children}</dl>
  </section>
);

const Field = ({ label, value, mono = false, wide = false }) => (
  <div className={`min-w-0 ${wide ? 'sm:col-span-2 xl:col-span-3' : ''}`}>
    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</dt>
    <dd className={`mt-0.5 text-sm break-words ${mono ? 'font-mono' : ''} ${value ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500 italic'}`}>
      {value || 'Not Provided'}
    </dd>
  </div>
);

const capital = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

const StudentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api.get(`/api/students/${id}`);
      setStudent(res.data.student);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load the student profile');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { setLoading(true); load(); }, [load]);
  useEffect(() => {
    api.get('/api/classes')
      .then((res) => setClasses((res.data.classes || []).filter((c) => c._id?.length === 24)))
      .catch(() => setClasses([]));
  }, []);

  const back = () => navigate('/admin/students');

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading profile">
        <div className="card p-6 h-44 animate-pulse" />
        <div className="card p-6 h-64 animate-pulse" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="card p-8 text-center max-w-xl mx-auto">
        <FiAlertTriangle className="mx-auto text-3xl text-rose-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Could not load this profile</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error || 'Student not found'}</p>
        <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
          <Button variant="primary" onClick={load}>Try again</Button>
          <Button variant="secondary" icon={FiArrowLeft} onClick={back}>Back to Student Directory</Button>
        </div>
      </div>
    );
  }

  const s = student;
  const name = s.user?.name || 'Student';
  const avatar = s.user?.avatar?.startsWith('http') ? s.user.avatar : '';
  const section = s.section?.name || s.section;
  const phone = s.phone || s.user?.phone;
  const address = studentAddress(s);
  const permanent = typeof s.address === 'object' ? formatAddress(s.address?.permanent) : '';
  const guardian = s.emergencyContact || {};
  const medical = s.medicalInfo || {};
  const list = (items) => (items || []).join(', ');
  const records = [
    ['Academic history', (s.academicHistory || []).map((h) => [h.year, h.class, h.grade, h.school].filter(Boolean).join(', '))],
    ['Achievements', (s.achievements || []).map((a) => [a.title, a.level, a.description].filter(Boolean).join(', '))],
    ['Extracurricular', (s.extracurricular || []).map((x) => [x.activity, x.level].filter(Boolean).join(', '))],
  ].filter(([, items]) => items.length);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <PageHeader
        title="Student Profile"
        subtitle="Complete student record, guardian details and academic placement."
        breadcrumbs={[{ label: 'Students', to: '/admin/students' }, { label: name }]}
      />

      <div className="card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="w-28 h-28 rounded-full overflow-hidden flex-shrink-0 mx-auto md:mx-0 bg-indigo-50 dark:bg-indigo-950/50 border-4 border-white dark:border-slate-800 shadow flex items-center justify-center">
            {avatar ? <img src={avatar} alt={name} className="w-full h-full object-cover" /> : <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">{getInitials(name)}</span>}
          </div>
          <div className="flex-1 min-w-0 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">{name}</h2>
              <StatusBadge status={s.status} variant={studentStatusVariant(s.status)} dot>{getStatusLabel(s.status)}</StatusBadge>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {s.class?.name || 'Unassigned class'}{section ? `, Section ${section}` : ''}
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-2 text-sm text-left text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2 min-w-0"><FiUser className="text-slate-400 flex-shrink-0" /><span className="font-mono truncate">{s.studentId}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiHash className="text-slate-400 flex-shrink-0" /><span className="truncate">Roll {s.rollNumber}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiMail className="text-slate-400 flex-shrink-0" /><span className="truncate">{s.user?.email || 'Not Provided'}</span></div>
              <div className="flex items-center gap-2 min-w-0"><FiPhone className="text-slate-400 flex-shrink-0" /><span className="truncate">{phone || 'Not Provided'}</span></div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0">
            <Button variant="primary" icon={FiEdit2} onClick={() => setEditing(s)}>Edit Student</Button>
            <Button variant="secondary" icon={FiArrowLeft} onClick={back}>Back to Student Directory</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Section icon={FiUser} title="Personal Information">
          <Field label="Full Name" value={s.user?.name} />
          <Field label="Email" value={s.user?.email} />
          <Field label="Date of Birth" value={s.dateOfBirth && formatDate(s.dateOfBirth)} />
          <Field label="Gender" value={capital(s.gender)} />
          <Field label="Phone" value={phone} />
          <Field label="Blood Group" value={s.bloodGroup || medical.bloodGroup} />
          <Field label="Nationality" value={s.nationality} />
          <Field label="Religion" value={s.religion} />
          <Field label="Address" value={address} wide />
          {permanent && permanent !== address && <Field label="Permanent Address" value={permanent} wide />}
        </Section>

        <Section icon={FiUsers} title="Parent / Guardian Information">
          <Field label="Father's Name" value={s.fatherName} />
          <Field label="Father's Phone" value={s.fatherPhone} />
          <Field label="Father's Occupation" value={s.fatherOccupation} />
          <Field label="Father's CNIC" value={s.fatherCnic} mono />
          <Field label="Mother's Name" value={s.motherName} />
          <Field label="Mother's Phone" value={s.motherPhone} />
          <Field label="Emergency Contact" value={[guardian.name, guardian.relation].filter(Boolean).join(', ')} />
          <Field label="Emergency Phone" value={guardian.phone} />
        </Section>

        <Section icon={FiBook} title="Academic Information">
          <Field label="Student ID" value={s.studentId} mono />
          <Field label="Roll Number" value={s.rollNumber} />
          <Field label="Class" value={s.class?.name} />
          <Field label="Section" value={section} />
          <Field label="Enrollment Date" value={s.enrollmentDate && formatDate(s.enrollmentDate)} />
          <Field label="Academic Status" value={getStatusLabel(s.status)} />
        </Section>

        <Section icon={FiHeart} title="Medical Information">
          <Field label="Allergies" value={list(medical.allergies)} />
          <Field label="Medications" value={list(medical.medications)} />
          <Field label="Disabilities" value={list(medical.disabilities)} />
          <Field label="Emergency Notes" value={medical.emergencyNotes} wide />
        </Section>

        {records.length > 0 && (
          <Section icon={FiLayers} title="Other Records">
            {records.map(([label, items]) => <Field key={label} label={label} value={items.join('; ')} wide />)}
          </Section>
        )}
      </div>

      <StudentEditModal student={editing} classes={classes} onClose={() => setEditing(null)} onSaved={load} />
    </motion.div>
  );
};

export default StudentProfile;
