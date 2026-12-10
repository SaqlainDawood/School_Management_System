import React, { useEffect, useMemo } from 'react';
import { FiEdit2, FiUser } from 'react-icons/fi';
import { formatDate, formatAddress } from '../../../utils/helpers';

const Row = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</dt>
    <dd className="mt-0.5 text-sm text-slate-900 dark:text-slate-100 break-words">{value || <span className="text-slate-400">—</span>}</dd>
  </div>
);

const Block = ({ title, onEdit, children, disabled }) => (
  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827]/60 p-4 sm:p-5">
    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">{title}</h3>
      <button type="button" onClick={onEdit} disabled={disabled}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50">
        <FiEdit2 /> Edit
      </button>
    </div>
    {children}
  </section>
);

const EnrollmentReviewStep = ({ form, photo, selectedClass, onEdit, submitting }) => {
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : ''), [photo]);
  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const addressDisplay = typeof form.address === 'object' ? formatAddress(form.address) : form.address;

  const section = (selectedClass?.sections || []).find((s) => s._id === form.sectionId);
  const grid = 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5';

  return (
    <div className="space-y-5">
      <Block title="Student Information" onEdit={() => onEdit(0)} disabled={submitting}>
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="w-24 h-24 rounded-full overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center self-center sm:self-start">
            {preview ? <img src={preview} alt="Student" className="w-full h-full object-cover" /> : <FiUser className="text-3xl text-slate-400" />}
          </div>
          <dl className={`${grid} flex-1`}>
            <Row label="Full Name" value={form.name} />
            <Row label="Email" value={form.email} />
            <Row label="Date of Birth" value={form.dateOfBirth && formatDate(form.dateOfBirth)} />
            <Row label="Gender" value={form.gender && form.gender.charAt(0).toUpperCase() + form.gender.slice(1)} />
            <Row label="Phone" value={form.phone} />
            <Row label="Blood Group" value={form.bloodGroup} />
            <Row label="Religion" value={form.religion} />
            <Row label="Nationality" value={form.nationality} />
            <div className="sm:col-span-2"><Row label="Address" value={addressDisplay} /></div>
          </dl>
        </div>
      </Block>

      <Block title="Parent & Guardian Information" onEdit={() => onEdit(1)} disabled={submitting}>
        <dl className={grid}>
          <Row label="Father's Name" value={form.fatherName} />
          <Row label="Father's Phone" value={form.fatherPhone} />
          <Row label="Father's Occupation" value={form.fatherOccupation} />
          <Row label="Father's CNIC" value={form.fatherCnic} />
          <Row label="Mother's Name" value={form.motherName} />
          <Row label="Mother's Phone" value={form.motherPhone} />
          <Row label="Guardian / Emergency Contact" value={form.guardianName && `${form.guardianName}${form.guardianRelation ? ` (${form.guardianRelation})` : ''}`} />
          <Row label="Emergency Number" value={form.emergencyPhone} />
        </dl>
      </Block>

      <Block title="Academic Enrollment" onEdit={() => onEdit(2)} disabled={submitting}>
        <dl className={grid}>
          <Row label="Student ID" value={form.studentId} />
          <Row label="Roll Number" value={form.rollNumber} />
          <Row label="Class" value={selectedClass && `${selectedClass.name} (${selectedClass.code})`} />
          <Row label="Section" value={section?.name} />
          <Row label="Academic Year" value={selectedClass?.academicYear} />
          <Row label="Enrollment Date" value={form.enrollmentDate && formatDate(form.enrollmentDate)} />
          <Row label="Status" value={form.status && form.status.charAt(0).toUpperCase() + form.status.slice(1)} />
        </dl>
      </Block>
    </div>
  );
};

export default EnrollmentReviewStep;
