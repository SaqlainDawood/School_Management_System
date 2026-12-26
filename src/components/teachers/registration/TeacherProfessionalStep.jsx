import React from 'react';
import { FiAward, FiBookOpen, FiBriefcase, FiFileText, FiHome, FiCalendar, FiExternalLink, FiTrash2 } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import TextArea from '../../forms/TextArea';
import TeacherDocumentsUpload from './TeacherDocumentsUpload';
import { FormSection } from '../../students/enrollment/StepShell';
import { QUALIFICATION_OPTIONS } from './teacherRegistrationConfig';

const THIS_YEAR = new Date().getFullYear();

const TeacherProfessionalStep = ({ form, errors, onChange, documents, onDocumentsChange, disabled, existingDocuments = [], onRemoveExistingDocument, isEdit = false }) => (
  <div className="space-y-5">
    <FormSection icon={FiAward} title="Educational Qualification">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Select label="Highest Qualification" name="qualificationLevel" value={form.qualificationLevel} onChange={onChange} error={errors.qualificationLevel} required placeholder="Select qualification" options={QUALIFICATION_OPTIONS} />
        <Input
          label={form.qualificationLevel === 'Other' ? 'Describe Qualification' : 'Degree / Certification Name'}
          name="degreeName" value={form.degreeName} onChange={onChange} error={errors.degreeName}
          required={form.qualificationLevel === 'Other'} icon={FiBookOpen} placeholder="e.g. MSc Physics"
        />
        <Input label="Field of Study / Specialization" name="specialization" value={form.specialization} onChange={onChange} error={errors.specialization} required placeholder="e.g. Physics, Mathematics" helperText="Shown in the teacher directory." />
        <Input label="Institution Name" name="institution" value={form.institution} onChange={onChange} error={errors.institution} icon={FiHome} placeholder="e.g. Bahauddin Zakariya University" />
        <Input label="Graduation Year" name="graduationYear" type="number" value={form.graduationYear} onChange={onChange} error={errors.graduationYear} icon={FiCalendar} placeholder="e.g. 2019" min="1950" max={THIS_YEAR} />
      </div>
    </FormSection>

    <FormSection icon={FiBriefcase} title="Professional Experience">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Input label="Total Experience (Years)" name="experienceYears" type="number" value={form.experienceYears} onChange={onChange} error={errors.experienceYears} required min="0" max="60" step="0.5" helperText="Enter 0 for fresh graduates." />
        <Input label="Previous Institution / School" name="previousInstitution" value={form.previousInstitution} onChange={onChange} error={errors.previousInstitution} icon={FiHome} placeholder="Most recent school or college (optional)" />
      </div>
      <TextArea label="Previous Teaching Experience Details" name="experienceDetails" value={form.experienceDetails} onChange={onChange} error={errors.experienceDetails} rows={3} placeholder="Subjects taught, grade levels, achievements (optional)" />
    </FormSection>

    <FormSection icon={FiFileText} title="Professional Documents (Optional)">
      {existingDocuments.length > 0 && (
        <ul className="mb-4 space-y-2" aria-label="Existing documents">
          {existingDocuments.map((d) => (
            <li key={d._id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 px-3 py-2 text-sm">
              <span className="flex items-center gap-2 min-w-0"><FiFileText className="flex-shrink-0 text-indigo-600 dark:text-indigo-400" /><span className="truncate">{d.name}</span></span>
              <span className="flex items-center gap-3 flex-shrink-0">
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"><FiExternalLink /> Open</a>
                {onRemoveExistingDocument && (
                  <button type="button" disabled={disabled} onClick={() => onRemoveExistingDocument(d)} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline disabled:opacity-50"><FiTrash2 /> Remove</button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      <TeacherDocumentsUpload documents={documents} onChange={onDocumentsChange} disabled={disabled} />
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        {isEdit ? 'New documents are uploaded securely right after your changes are saved. Existing documents are never removed unless you remove them here.' : 'Documents are uploaded securely right after the teacher account is created.'}
      </p>
    </FormSection>
  </div>
);

export default TeacherProfessionalStep;
