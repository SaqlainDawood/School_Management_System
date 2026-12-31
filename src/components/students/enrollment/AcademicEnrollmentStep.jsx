import React from 'react';
import { FiHash, FiBookOpen, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import ClassCombobox from './ClassCombobox';
import { FormSection } from './StepShell';
import { STUDENT_STATUS } from '../../../utils/constants';

const AcademicEnrollmentStep = ({ form, errors, onChange, setField, classes, classesLoading, classesError, onRetry, selectedClass }) => {
  const sections = selectedClass?.sections || [];
  const cap = Number(selectedClass?.capacity) || 0;
  const enrolled = (selectedClass?.students || []).length;

  return (
    <div className="space-y-5">
      <FormSection icon={FiHash} title="Student Identification">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Input label="Student ID" name="studentId" value={form.studentId} onChange={onChange} error={errors.studentId} required icon={FiHash} placeholder="e.g. STU-2026-001" />
          <Input label="Roll Number" name="rollNumber" value={form.rollNumber} onChange={onChange} error={errors.rollNumber} required icon={FiHash} placeholder="e.g. 15" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Student ID and roll number must be unique within the selected class and section.</p>
      </FormSection>

      <FormSection icon={FiBookOpen} title="Class & Section">
        {classesError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300">
            <span className="flex items-center gap-2"><FiAlertTriangle /> {classesError}</span>
            <button type="button" onClick={onRetry} className="font-semibold underline">Retry</button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <ClassCombobox
            classes={classes} value={form.class} loading={classesLoading}
            error={errors.class}
            onChange={(id) => { setField('class', id); setField('sectionId', ''); }}
          />
          <Select
            label="Section" name="sectionId" value={form.sectionId} onChange={onChange}
            error={errors.sectionId} required={sections.length > 0}
            disabled={!selectedClass || sections.length === 0}
            placeholder={!selectedClass ? 'Select a class first' : sections.length ? 'Select section' : 'No sections for this class'}
            options={sections.map((s) => ({ value: s._id, label: s.name }))}
          />
        </div>

        {selectedClass && (
          <div className="rounded-lg bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 px-4 py-3 text-sm grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Class</p><p className="font-semibold text-slate-900 dark:text-slate-100">{selectedClass.name}</p></div>
            <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Academic Year</p><p className="font-semibold text-slate-900 dark:text-slate-100">{selectedClass.academicYear}</p></div>
            <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Enrolled</p><p className="font-semibold text-slate-900 dark:text-slate-100">{enrolled}</p></div>
            <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Seats Left</p>
              <p className={`font-semibold ${cap > 0 && enrolled >= cap ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {cap > 0 ? Math.max(cap - enrolled, 0) : 'No limit'}
              </p>
            </div>
          </div>
        )}
      </FormSection>

      <FormSection icon={FiCalendar} title="Enrollment Details">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Input label="Academic Year" name="academicYear" value={selectedClass?.academicYear || ''} readOnly disabled placeholder="Set by class" />
          <Input label="Enrollment Date" name="enrollmentDate" type="date" value={form.enrollmentDate} onChange={onChange} error={errors.enrollmentDate} required />
          <Select label="Enrollment Status" name="status" value={form.status} onChange={onChange} error={errors.status} required
            options={STUDENT_STATUS.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
        </div>
      </FormSection>
    </div>
  );
};

export default AcademicEnrollmentStep;
