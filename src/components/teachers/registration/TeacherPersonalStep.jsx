import React from 'react';
import { FiCamera, FiUser, FiMail, FiPhone, FiCalendar, FiMapPin, FiAlertCircle } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import TeacherPhotoUpload from './TeacherPhotoUpload';
import { FormSection } from '../../students/enrollment/StepShell';
import { GENDER_OPTIONS } from '../../../utils/constants';
import { RELATION_OPTIONS } from './teacherRegistrationConfig';

const _now = new Date();
const MAX_DOB = new Date(_now.getFullYear() - 18, _now.getMonth(), _now.getDate()).toISOString().split('T')[0];

const TeacherPersonalStep = ({ form, errors, onChange, photo, onPhotoChange, existingPhotoUrl = '', onRemoveExistingPhoto, isEdit = false }) => {
  const maxDob = MAX_DOB;

  return (
    <div className="space-y-5">
      <FormSection icon={FiCamera} title="Profile Photograph">
        <TeacherPhotoUpload file={photo} onChange={onPhotoChange} error={errors.avatar} existingUrl={existingPhotoUrl} onRemoveExisting={onRemoveExistingPhoto} required={!isEdit} />
      </FormSection>

      <FormSection icon={FiUser} title="Personal Details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Input label="Full Name" name="name" value={form.name} onChange={onChange} error={errors.name} required icon={FiUser} placeholder="e.g. Sara Ahmed" autoComplete="off" />
          <Input label="Email Address" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} required icon={FiMail} placeholder="teacher@example.com" autoComplete="off" helperText={isEdit ? 'Used for login. Changing it keeps the current password and sends no invitation.' : 'Used for login. An invitation to set a password is sent here.'} />
          <Input label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={onChange} error={errors.dateOfBirth} required icon={FiCalendar} max={maxDob} />
          <Select label="Gender" name="gender" value={form.gender} onChange={onChange} error={errors.gender} required placeholder="Select gender" options={GENDER_OPTIONS} />
          <Input label="Phone Number" name="phone" type="tel" value={form.phone} onChange={onChange} error={errors.phone} required icon={FiPhone} placeholder="+92 300 1234567" />
        </div>
      </FormSection>

      <FormSection icon={FiMapPin} title="Residential Address">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Input className="md:col-span-2" label="Street Address" name="street" value={form.street} onChange={onChange} error={errors.street} required placeholder="House / street, area" />
          <Input label="City" name="city" value={form.city} onChange={onChange} error={errors.city} required placeholder="e.g. Multan" />
          <Input label="State / Province" name="state" value={form.state} onChange={onChange} error={errors.state} placeholder="e.g. Punjab" />
          <Input label="Postal Code" name="zipCode" value={form.zipCode} onChange={onChange} error={errors.zipCode} placeholder="e.g. 60000" />
          <Input label="Country" name="country" value={form.country} onChange={onChange} error={errors.country} placeholder="Pakistan" />
        </div>
      </FormSection>

      <FormSection icon={FiAlertCircle} title="Emergency Contact">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Input label="Contact Name" name="emergencyName" value={form.emergencyName} onChange={onChange} error={errors.emergencyName} required icon={FiUser} placeholder="Full name" />
          <Select label="Relationship" name="emergencyRelation" value={form.emergencyRelation} onChange={onChange} error={errors.emergencyRelation} required placeholder="Select relationship" options={RELATION_OPTIONS} />
          <Input label="Contact Phone" name="emergencyPhone" type="tel" value={form.emergencyPhone} onChange={onChange} error={errors.emergencyPhone} required icon={FiPhone} placeholder="+92 300 1234567" />
        </div>
      </FormSection>
    </div>
  );
};

export default TeacherPersonalStep;
