import React, { useEffect, useMemo, useState } from 'react';
import { FiEdit2, FiUser, FiFileText, FiStar, FiLock } from 'react-icons/fi';
import { formatDate } from '../../../utils/helpers';
import {
  STATUS_OPTIONS, DOCUMENT_TYPE_OPTIONS, labelFor, resolveDesignation,
} from './teacherRegistrationConfig';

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
      <button
        type="button" onClick={onEdit} disabled={disabled}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
      >
        <FiEdit2 /> Edit
      </button>
    </div>
    {children}
  </section>
);

const capitalize = (v) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : '');

const TeacherReviewStep = ({ form, photo, documents, departments, classes, subjects, onEdit, submitting, existingPhotoUrl = '', existingDocuments = [] }) => {
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!photo) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const grid = 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5';
  const department = departments.find((d) => d._id === form.departmentId);

  const address = [form.street, form.city, form.state, form.zipCode, form.country].filter((p) => p && p.trim()).join(', ');

  const assignmentsByClass = useMemo(
    () => form.classIds.map((cid) => {
      const cls = classes.find((c) => c._id === cid);
      const subs = form.assignments
        .filter((a) => a.classId === cid)
        .map((a) => subjects.find((s) => s._id === a.subjectId))
        .filter(Boolean);
      return { cid, cls, subs };
    }),
    [form.classIds, form.assignments, classes, subjects]
  );
  const subjectTotal = new Set(form.assignments.map((a) => a.subjectId)).size;
  const homeroom = classes.find((c) => c._id === form.classTeacherClassId);

  const qualification = [form.qualificationLevel, form.degreeName && `– ${form.degreeName}`].filter(Boolean).join(' ');
  const salaryText = form.salaryAmount !== ''
    ? `${form.salaryCurrency} ${Number(form.salaryAmount).toLocaleString()}${form.salaryPaymentDate ? ` · paid ${formatDate(form.salaryPaymentDate)}` : ''}`
    : '';
  const bankText = form.bankName
    ? `${form.bankName}${form.accountNumber ? ` · account ending ${form.accountNumber.slice(-4)}` : ''}`
    : '';

  return (
    <div className="space-y-5">
      <Block title="Personal Information" onEdit={() => onEdit(0)} disabled={submitting}>
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="w-24 h-24 rounded-full overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center self-center sm:self-start">
            {preview || existingPhotoUrl ? <img src={preview || existingPhotoUrl} alt="Teacher" className="w-full h-full object-cover" /> : <FiUser className="text-3xl text-slate-400" />}
          </div>
          <dl className={`${grid} flex-1`}>
            <Row label="Full Name" value={form.name} />
            <Row label="Email" value={form.email} />
            <Row label="Date of Birth" value={form.dateOfBirth && formatDate(form.dateOfBirth)} />
            <Row label="Gender" value={capitalize(form.gender)} />
            <Row label="Phone" value={form.phone} />
            <Row label="Emergency Contact" value={form.emergencyName && `${form.emergencyName} (${form.emergencyRelation}) · ${form.emergencyPhone}`} />
            <div className="sm:col-span-2"><Row label="Residential Address" value={address} /></div>
          </dl>
        </div>
      </Block>

      <Block title="Professional Information" onEdit={() => onEdit(1)} disabled={submitting}>
        <dl className={grid}>
          <Row label="Qualification" value={qualification} />
          <Row label="Specialization" value={form.specialization} />
          <Row label="Institution" value={form.institution && `${form.institution}${form.graduationYear ? ` (${form.graduationYear})` : ''}`} />
          <Row label="Experience" value={`${form.experienceYears || 0} year${Number(form.experienceYears) === 1 ? '' : 's'}`} />
          <Row label="Previous Institution" value={form.previousInstitution} />
          <Row label="Experience Details" value={form.experienceDetails} />
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Documents</dt>
            <dd className="mt-1">
              {documents.length === 0 && existingDocuments.length === 0 ? (
                <span className="text-sm text-slate-400">No documents attached</span>
              ) : (
                <ul className="space-y-1">
                  {existingDocuments.map((d) => (
                    <li key={d._id} className="flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100">
                      <FiFileText className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span className="truncate">{d.name}</span>
                      <span className="text-[11px] text-slate-400 flex-shrink-0">Existing</span>
                    </li>
                  ))}
                  {documents.map((d) => (
                    <li key={d.id} className="flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100">
                      <FiFileText className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                      <span className="truncate">{d.file.name}</span>
                      <span className="text-[11px] text-slate-400 flex-shrink-0">{labelFor(DOCUMENT_TYPE_OPTIONS, d.docType)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
        </dl>
      </Block>

      <Block title="Employment Information" onEdit={() => onEdit(2)} disabled={submitting}>
        <dl className={grid}>
          <Row label="Teacher ID" value={form.teacherId} />
          <Row label="Department" value={department && `${department.name} (${department.code})`} />
          <Row label="Designation" value={resolveDesignation(form)} />
          <Row label="Joining Date" value={form.joinDate && formatDate(form.joinDate)} />
          <Row label="Employment Status" value={labelFor(STATUS_OPTIONS, form.status)} />
          <Row label="Salary" value={salaryText} />
          <Row label="Bank" value={bankText} />
        </dl>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"><FiLock /> Salary and bank details are visible to administrators only.</p>
      </Block>

      <Block title="Academic Assignments" onEdit={() => onEdit(3)} disabled={submitting}>
        <div className="grid grid-cols-3 gap-3 text-center mb-4">
          {[['Classes', form.classIds.length], ['Subjects', subjectTotal], ['Pairs', form.assignments.length]].map(([l, v]) => (
            <div key={l} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-2.5">
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{v}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{l}</p>
            </div>
          ))}
        </div>
        {assignmentsByClass.length === 0 ? (
          <p className="text-sm text-slate-400">No classes or subjects assigned yet. They can be assigned later.</p>
        ) : (
          <ul className="space-y-2.5">
            {assignmentsByClass.map(({ cid, cls, subs }) => (
              <li key={cid} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 px-3 py-2.5">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {cls?.name || 'Class'} <span className="font-normal text-slate-400">{cls?.code}</span>
                  {form.classTeacherClassId === cid && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"><FiStar /> Class Teacher</span>
                  )}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {subs.length ? subs.map((s) => s.name).join(', ') : 'No subjects (class teacher only)'}
                </p>
              </li>
            ))}
          </ul>
        )}
        {homeroom && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Will be set as class teacher of {homeroom.name}.</p>}
      </Block>
    </div>
  );
};

export default TeacherReviewStep;
