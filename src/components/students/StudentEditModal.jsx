import React, { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import Modal from '../modals/Modal';
import StudentForm from '../forms/StudentForm';
import api from '../../utils/api';
import { toStudentFormData } from './studentHelpers';

/** The existing student editing form, shared by the directory and the profile page. */
const StudentEditModal = ({ student, classes, onClose, onSaved }) => {
  const [saving, setSaving] = useState(false);
  const initialData = useMemo(() => (student ? toStudentFormData(student) : null), [student]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await api.put(`/api/students/${student._id}`, data);
      toast.success('Student updated successfully');
      onClose();
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save student');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(student)} onClose={onClose} title="Update Student Details" size="lg">
      {student && (
        <StudentForm initialData={initialData} onSubmit={handleSubmit} onCancel={onClose} loading={saving} classes={classes} />
      )}
    </Modal>
  );
};

export default StudentEditModal;
