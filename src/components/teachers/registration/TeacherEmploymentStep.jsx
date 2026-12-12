import React from 'react';
import { FiHash, FiCalendar, FiBriefcase, FiLock, FiDollarSign, FiCreditCard, FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import { FormSection } from '../../students/enrollment/StepShell';
import { DESIGNATION_OPTIONS, STATUS_OPTIONS, CURRENCY_OPTIONS } from './teacherRegistrationConfig';

const TeacherEmploymentStep = ({
  form, errors, onChange,
  departments, departmentsLoading, departmentsError, onRetryDepartments,
  suggestedId, onSuggestId,
}) => (
  <div className="space-y-5">
    <FormSection icon={FiHash} title="Teacher Identification">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <div>
          <Input
            className="!mb-1"
            label="Teacher ID" name="teacherId" value={form.teacherId} onChange={onChange} error={errors.teacherId}
            required icon={FiHash} placeholder="e.g. TCH-0001" autoComplete="off"
            helperText="Must be unique. Type your own ID or use the suggested one."
          />
          {suggestedId && form.teacherId !== suggestedId && (
            <button type="button" onClick={onSuggestId} className="mb-4 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              <FiRefreshCw /> Use suggested ID {suggestedId}
            </button>
          )}
        </div>
        <Input label="Joining Date" name="joinDate" type="date" value={form.joinDate} onChange={onChange} error={errors.joinDate} required icon={FiCalendar} />
        <Select label="Employment Status" name="status" value={form.status} onChange={onChange} error={errors.status} required options={STATUS_OPTIONS} />
      </div>
    </FormSection>

    <FormSection icon={FiBriefcase} title="Department & Designation">
      {departmentsError ? (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 px-3 py-2.5 text-sm text-rose-700 dark:text-rose-300 mb-4">
          <span className="flex items-center gap-2"><FiAlertTriangle /> {departmentsError}</span>
          <button type="button" onClick={onRetryDepartments} className="font-semibold underline">Retry</button>
        </div>
      ) : null}
      {!departmentsLoading && !departmentsError && departments.length === 0 && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300 mb-4">
          No departments exist yet. Create a department first (Coordinator → Departments), then return to register the teacher.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Select
          label="Department" name="departmentId" value={form.departmentId} onChange={onChange} error={errors.departmentId} required
          disabled={departmentsLoading || departments.length === 0}
          placeholder={departmentsLoading ? 'Loading departments…' : 'Select department'}
          options={departments.map((d) => ({ value: d._id, label: `${d.name} (${d.code})` }))}
        />
        <Select label="Designation" name="designation" value={form.designation} onChange={onChange} error={errors.designation} required placeholder="Select designation" options={DESIGNATION_OPTIONS} />
        {form.designation === 'Other' && (
          <Input label="Specify Designation" name="designationOther" value={form.designationOther} onChange={onChange} error={errors.designationOther} required placeholder="e.g. Head of Sports" />
        )}
      </div>
    </FormSection>

    <FormSection icon={FiDollarSign} title="Compensation (Optional)">
      <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3"><FiLock /> Visible to administrators only. Not shown in the teacher directory.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
        <Input label="Salary Amount" name="salaryAmount" type="number" min="0" value={form.salaryAmount} onChange={onChange} error={errors.salaryAmount} placeholder="e.g. 85000" />
        <Select label="Currency" name="salaryCurrency" value={form.salaryCurrency} onChange={onChange} error={errors.salaryCurrency} options={CURRENCY_OPTIONS} />
        <Input label="Payment Date" name="salaryPaymentDate" type="date" value={form.salaryPaymentDate} onChange={onChange} error={errors.salaryPaymentDate} />
      </div>
    </FormSection>

    <FormSection icon={FiCreditCard} title="Bank Information (Optional)">
      <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3"><FiLock /> Stored securely and never returned in list or public responses.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
        <Input label="Bank Name" name="bankName" value={form.bankName} onChange={onChange} error={errors.bankName} placeholder="e.g. HBL" autoComplete="off" />
        <Input label="Account Number" name="accountNumber" value={form.accountNumber} onChange={onChange} error={errors.accountNumber} autoComplete="off" />
        <Input label="Routing / Branch" name="routingNumber" value={form.routingNumber} onChange={onChange} error={errors.routingNumber} placeholder="Branch code" autoComplete="off" />
      </div>
    </FormSection>
  </div>
);

export default TeacherEmploymentStep;
