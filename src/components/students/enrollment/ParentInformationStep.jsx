import React from 'react';
import { FiUser, FiPhone, FiBriefcase, FiCreditCard, FiAlertCircle } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import { FormSection } from './StepShell';
import { GUARDIAN_RELATIONS } from './enrollmentConfig';

const ParentInformationStep = ({ form, errors, onChange }) => (
  <div className="space-y-5">
    <FormSection icon={FiUser} title="Father's Information">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Input label="Father's Full Name" name="fatherName" value={form.fatherName} onChange={onChange} error={errors.fatherName} required icon={FiUser} />
        <Input label="Father's Phone Number" name="fatherPhone" type="tel" value={form.fatherPhone} onChange={onChange} error={errors.fatherPhone} required icon={FiPhone} placeholder="+92 300 1234567" />
        <Input label="Father's Occupation" name="fatherOccupation" value={form.fatherOccupation} onChange={onChange} error={errors.fatherOccupation} icon={FiBriefcase} />
        <Input label="Father's CNIC / ID Number" name="fatherCnic" value={form.fatherCnic} onChange={onChange} error={errors.fatherCnic} icon={FiCreditCard} placeholder="12345-6789012-3" helperText="Format: 12345-6789012-3" />
      </div>
    </FormSection>

    <FormSection icon={FiUser} title="Mother's Information">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Input label="Mother's Full Name" name="motherName" value={form.motherName} onChange={onChange} error={errors.motherName} icon={FiUser} />
        <Input label="Mother's Phone Number" name="motherPhone" type="tel" value={form.motherPhone} onChange={onChange} error={errors.motherPhone} icon={FiPhone} />
      </div>
    </FormSection>

    <FormSection icon={FiAlertCircle} title="Guardian / Emergency Contact">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Input label="Guardian Name" name="guardianName" value={form.guardianName} onChange={onChange} error={errors.guardianName} icon={FiUser} />
        <Select label="Relationship" name="guardianRelation" value={form.guardianRelation} onChange={onChange} error={errors.guardianRelation} placeholder="Select relationship" options={GUARDIAN_RELATIONS} />
        <Input label="Emergency Contact Number" name="emergencyPhone" type="tel" value={form.emergencyPhone} onChange={onChange} error={errors.emergencyPhone} icon={FiPhone} />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">Optional. Saved as the student's emergency contact.</p>
    </FormSection>

    <FormSection icon={FiUser} title="Parent Portal Access">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Select label="Create Parent Portal account" name="createParentAccount" value={form.createParentAccount} onChange={onChange} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        {form.createParentAccount === 'yes' && (
          <>
            <Select label="Who should receive access?" name="portalGuardian" value={form.portalGuardian} onChange={onChange} options={[{ value: 'father', label: 'Father' }, { value: 'mother', label: 'Mother' }, { value: 'guardian', label: 'Other Guardian' }]} />
            <Input label="Guardian Email (optional)" name="guardianEmail" type="email" value={form.guardianEmail} onChange={onChange} />
            <Input label="Guardian Mobile Number" name="guardianMobile" type="tel" value={form.guardianMobile} onChange={onChange} />
            <Input label="Existing Parent ID (sibling)" name="existingParentId" value={form.existingParentId} onChange={onChange} placeholder="PAR-2027-0001" helperText="Fill only to link this student to an existing parent" />
          </>
        )}
      </div>
    </FormSection>
  </div>
);

export default ParentInformationStep;
