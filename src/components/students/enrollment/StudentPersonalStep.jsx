import React from 'react';
import { FiCamera, FiUser, FiMail, FiPhone, FiCalendar, FiGlobe } from 'react-icons/fi';
import Input from '../../forms/Input';
import Select from '../../forms/Select';
import TextArea from '../../forms/TextArea';
import StudentPhotoUpload from './StudentPhotoUpload';
import { FormSection } from './StepShell';
import { GENDER_OPTIONS, BLOOD_GROUPS } from '../../../utils/constants';
import { todayISO } from './enrollmentConfig';

const MAX_DOB = todayISO();

const StudentPersonalStep = ({ form, errors, onChange, photo, onPhotoChange }) => (
  <div className="space-y-5">
    <FormSection icon={FiCamera} title="Profile Photograph">
      <StudentPhotoUpload file={photo} onChange={onPhotoChange} error={errors.avatar} />
    </FormSection>

    <FormSection icon={FiUser} title="Personal Details">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Input label="Student Full Name" name="name" value={form.name} onChange={onChange} error={errors.name} required icon={FiUser} placeholder="e.g. Ayesha Khan" autoComplete="off" />
        <Input label="Email Address" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} required icon={FiMail} placeholder="student@example.com" autoComplete="off" />
        <Input label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={onChange} error={errors.dateOfBirth} required icon={FiCalendar} max={MAX_DOB} />
        <Select label="Gender" name="gender" value={form.gender} onChange={onChange} error={errors.gender} required placeholder="Select gender" options={GENDER_OPTIONS} />
        <Input label="Phone Number" name="phone" type="tel" value={form.phone} onChange={onChange} error={errors.phone} icon={FiPhone} placeholder="+92 300 1234567" />
        <Select label="Blood Group" name="bloodGroup" value={form.bloodGroup} onChange={onChange} error={errors.bloodGroup} placeholder="Select blood group" options={BLOOD_GROUPS.map((b) => ({ value: b, label: b }))} />
        <Input label="Religion" name="religion" value={form.religion} onChange={onChange} error={errors.religion} placeholder="e.g. Islam" />
        <Input label="Nationality" name="nationality" value={form.nationality} onChange={onChange} error={errors.nationality} icon={FiGlobe} placeholder="e.g. Pakistani" />
      </div>
      <TextArea label="Residential Address" name="address" value={form.address} onChange={onChange} error={errors.address} rows={3} placeholder="House / street, area, city" />
    </FormSection>
  </div>
);

export default StudentPersonalStep;
