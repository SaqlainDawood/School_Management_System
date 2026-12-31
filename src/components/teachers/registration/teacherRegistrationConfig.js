import { FiUser, FiAward, FiBriefcase, FiLayers, FiCheckCircle } from 'react-icons/fi';

export const TEACHER_STEPS = [
  {
    key: 'personal',
    label: 'Personal Information',
    short: 'Personal',
    icon: FiUser,
    title: 'Personal Information',
    description: "Enter the teacher's personal details and upload their profile photograph.",
  },
  {
    key: 'professional',
    label: 'Professional Information',
    short: 'Professional',
    icon: FiAward,
    title: 'Professional Information',
    description: "Enter the teacher's educational qualifications, teaching specialization, and professional experience.",
  },
  {
    key: 'employment',
    label: 'Employment Details',
    short: 'Employment',
    icon: FiBriefcase,
    title: 'Employment Information',
    description: "Configure the teacher's employment information, department, designation, and compensation details.",
  },
  {
    key: 'assignments',
    label: 'Academic Assignments',
    short: 'Assignments',
    icon: FiLayers,
    title: 'Academic Assignments',
    description: 'Assign teaching classes and subjects to the newly registered teacher.',
  },
  {
    key: 'review',
    label: 'Review & Confirm',
    short: 'Review',
    icon: FiCheckCircle,
    title: 'Review & Confirm',
    description: 'Review the complete teacher profile and employment information before creating the teacher account.',
  },
];

const opt = (list) => list.map((v) => ({ value: v, label: v }));

export const QUALIFICATION_OPTIONS = opt([
  'Matriculation',
  'Intermediate',
  "Bachelor's Degree",
  "Master's Degree",
  'MPhil',
  'PhD',
  'B.Ed',
  'M.Ed',
  'Other Professional Certification',
  'Other',
]);

export const DESIGNATION_OPTIONS = opt([
  'Principal',
  'Vice Principal',
  'Senior Teacher',
  'Subject Teacher',
  'Junior Teacher',
  'Lecturer',
  'Assistant Professor',
  'Professor',
  'Coordinator',
  'Other',
]);

export const RELATION_OPTIONS = opt([
  'Father', 'Mother', 'Spouse', 'Brother', 'Sister', 'Son', 'Daughter', 'Friend', 'Other',
]);

export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'on_leave', label: 'On Leave' },
  { value: 'terminated', label: 'Terminated' },
];

export const CURRENCY_OPTIONS = opt(['PKR', 'USD', 'GBP', 'EUR', 'AED', 'SAR']);

export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'cv', label: 'CV / Resume' },
  { value: 'certificate', label: 'Educational Certificate' },
  { value: 'professional_certification', label: 'Professional Certification' },
  { value: 'experience_letter', label: 'Experience Letter' },
  { value: 'other', label: 'Other' },
];

export const todayISO = () => new Date().toISOString().split('T')[0];

export const INITIAL_TEACHER_FORM = () => ({
  // Step 1
  name: '', email: '', dateOfBirth: '', gender: '', phone: '',
  street: '', city: '', state: '', zipCode: '', country: 'Pakistan',
  emergencyName: '', emergencyRelation: '', emergencyPhone: '',
  // Step 2
  qualificationLevel: '', degreeName: '', specialization: '', institution: '', graduationYear: '',
  experienceYears: '0', experienceDetails: '', previousInstitution: '',
  // Step 3
  teacherId: '', joinDate: todayISO(), status: 'active', departmentId: '',
  designation: '', designationOther: '',
  salaryAmount: '', salaryCurrency: 'PKR', salaryPaymentDate: '',
  bankName: '', accountNumber: '', routingNumber: '',
  // Step 4
  classIds: [], assignments: [], classTeacherClassId: '',
  confirmClassTeacherOverride: false, replaceExistingAssignments: false,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s-]{10,15}$/;
const TEACHER_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._/-]{1,29}$/;

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export const DOCUMENT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const DOCUMENT_MAX_BYTES = 4 * 1024 * 1024; // Vercel request-size limit
export const MAX_DOCUMENTS = 10;

export const validateTeacherPhoto = (file) => {
  if (!file) return 'A teacher profile photo is required';
  if (!PHOTO_TYPES.includes(file.type)) return 'Only JPG, JPEG, PNG or WEBP images are allowed';
  if (file.size > PHOTO_MAX_BYTES) return 'Photo must be 5 MB or smaller';
  return '';
};

export const validateDocumentFile = (file) => {
  if (!DOCUMENT_TYPES.includes(file.type)) return `"${file.name}": only PDF, JPG, PNG or DOCX files are allowed`;
  if (file.size > DOCUMENT_MAX_BYTES) return `"${file.name}": each document must be 4 MB or smaller`;
  return '';
};

/** The designation actually sent to the server. */
export const resolveDesignation = (f) =>
  f.designation === 'Other' ? f.designationOther.trim() : f.designation;

/** Returns an { field: message } map for one step (empty = valid). */
export const validateTeacherStep = (stepIndex, f, { photo, classes = [] } = {}) => {
  const e = {};

  if (stepIndex === 0) {
    const photoError = validateTeacherPhoto(photo);
    if (photoError) e.avatar = photoError;

    if (!f.name.trim()) e.name = 'Full name is required';
    else if (f.name.trim().length < 2 || f.name.trim().length > 50) e.name = 'Name must be 2-50 characters';

    if (!f.email.trim()) e.email = 'Email address is required';
    else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';

    if (!f.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
    else {
      const dob = new Date(f.dateOfBirth);
      const eighteen = new Date(dob);
      eighteen.setFullYear(eighteen.getFullYear() + 18);
      if (Number.isNaN(dob.getTime())) e.dateOfBirth = 'Enter a valid date';
      else if (dob > new Date()) e.dateOfBirth = 'Date of birth cannot be in the future';
      else if (eighteen > new Date()) e.dateOfBirth = 'Teacher must be at least 18 years old';
    }

    if (!f.gender) e.gender = 'Gender is required';
    if (!f.phone.trim()) e.phone = 'Phone number is required';
    else if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number';

    if (!f.street.trim()) e.street = 'Street address is required';
    if (!f.city.trim()) e.city = 'City is required';

    if (!f.emergencyName.trim()) e.emergencyName = 'Contact name is required';
    if (!f.emergencyRelation) e.emergencyRelation = 'Relationship is required';
    if (!f.emergencyPhone.trim()) e.emergencyPhone = 'Contact phone is required';
    else if (!PHONE_RE.test(f.emergencyPhone.trim())) e.emergencyPhone = 'Enter a valid phone number';
  }

  if (stepIndex === 1) {
    if (!f.qualificationLevel) e.qualificationLevel = 'Highest qualification is required';
    if (f.qualificationLevel === 'Other' && !f.degreeName.trim()) e.degreeName = 'Please describe the qualification';
    if (!f.specialization.trim()) e.specialization = 'Field of study / specialization is required';
    if (f.graduationYear) {
      const y = Number(f.graduationYear);
      if (!Number.isInteger(y) || y < 1950 || y > new Date().getFullYear()) e.graduationYear = 'Enter a valid year';
    }
    const years = Number(f.experienceYears);
    if (f.experienceYears === '' || !Number.isFinite(years) || years < 0 || years > 60) {
      e.experienceYears = 'Enter 0 to 60 (0 for fresh graduates)';
    }
  }

  if (stepIndex === 2) {
    if (!f.teacherId.trim()) e.teacherId = 'Teacher ID is required';
    else if (!TEACHER_ID_RE.test(f.teacherId.trim())) e.teacherId = 'Use letters, numbers and - _ . / only';
    if (!f.joinDate) e.joinDate = 'Joining date is required';
    if (!f.status) e.status = 'Employment status is required';
    if (!f.departmentId) e.departmentId = 'Please select a department';
    if (!f.designation) e.designation = 'Designation is required';
    else if (f.designation === 'Other' && !f.designationOther.trim()) e.designationOther = 'Please enter the designation';
    if (f.salaryAmount !== '') {
      const n = Number(f.salaryAmount);
      if (!Number.isFinite(n) || n < 0) e.salaryAmount = 'Enter a valid amount';
    }
    if (f.accountNumber.trim() && !f.bankName.trim()) e.bankName = 'Bank name is required with an account number';
  }

  if (stepIndex === 3) {
    if (f.classTeacherClassId && !f.classIds.includes(f.classTeacherClassId)) {
      e.classTeacherClassId = 'The class teacher class must be one of the selected classes';
    }
    const empty = f.classIds.filter(
      (cid) => f.classTeacherClassId !== cid && !f.assignments.some((a) => a.classId === cid)
    );
    if (empty.length) {
      const names = empty.map((cid) => classes.find((c) => c._id === cid)?.name || 'a class');
      e.assignments = `Select at least one subject for ${names.join(', ')} or remove the class`;
    }
  }
  return e;
};

/** Which step owns a given server-side field error. */
export const TEACHER_FIELD_TO_STEP = {
  avatar: 0, name: 0, email: 0, dateOfBirth: 0, gender: 0, phone: 0,
  street: 0, city: 0, state: 0, zipCode: 0, country: 0,
  emergencyName: 0, emergencyRelation: 0, emergencyPhone: 0,
  qualificationLevel: 1, degreeName: 1, specialization: 1, institution: 1, graduationYear: 1,
  experienceYears: 1, experienceDetails: 1, previousInstitution: 1,
  teacherId: 2, joinDate: 2, status: 2, departmentId: 2, designation: 2, designationOther: 2,
  salaryAmount: 2, salaryCurrency: 2, salaryPaymentDate: 2, bankName: 2, accountNumber: 2, routingNumber: 2,
  assignments: 3, classTeacherClassId: 3,
};

export const labelFor = (options, value) => options.find((o) => o.value === value)?.label || value || '';
