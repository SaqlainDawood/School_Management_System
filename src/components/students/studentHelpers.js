import { formatAddress } from '../../utils/helpers';

/** Students store { current, permanent }; older records may hold a plain string. */
export const studentAddress = (student) => {
  const a = student?.address;
  if (typeof a === 'string') return a;
  return formatAddress(a?.current) || formatAddress(a?.permanent) || formatAddress(student?.user?.address);
};

export const toStudentFormData = (student) => ({
  name: student.user?.name || '',
  email: student.user?.email || '',
  studentId: student.studentId || '',
  rollNumber: student.rollNumber || '',
  class: student.class?._id || '',
  section: student.section?.name || student.section || '',
  dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
  gender: student.gender || '',
  phone: student.phone || '',
  address: studentAddress(student),
  status: student.status || 'active',
  fatherName: student.fatherName || '',
  fatherPhone: student.fatherPhone || '',
  fatherOccupation: student.fatherOccupation || '',
  fatherCnic: student.fatherCnic || '',
  motherName: student.motherName || '',
  motherPhone: student.motherPhone || '',
});

export const studentStatusVariant = (status) =>
  ({ active: 'success', graduated: 'info', inactive: 'neutral', suspended: 'danger', transferred: 'warning' })[status] || 'neutral';
