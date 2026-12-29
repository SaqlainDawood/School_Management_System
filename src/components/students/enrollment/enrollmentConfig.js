import { FiUser, FiUsers, FiBookOpen, FiCheckCircle } from 'react-icons/fi';

export const ENROLLMENT_STEPS = [
  {
    key: 'personal',
    label: 'Personal Information',
    short: 'Personal',
    icon: FiUser,
    title: 'Student Personal Information',
    description: "Enter the student's personal details and upload their profile photograph.",
  },
  {
    key: 'parents',
    label: 'Parent Information',
    short: 'Parents',
    icon: FiUsers,
    title: 'Parent & Guardian Information',
    description: "Provide the student's family and emergency contact information.",
  },
  {
    key: 'academic',
    label: 'Academic Enrollment',
    short: 'Academic',
    icon: FiBookOpen,
    title: 'Academic Enrollment',
    description: 'Select the academic class and assign the student to the appropriate class and section.',
  },
  {
    key: 'review',
    label: 'Review & Confirm',
    short: 'Review',
    icon: FiCheckCircle,
    title: 'Review & Confirm',
    description: 'Review all student information before completing enrollment.',
  },
];

export const GUARDIAN_RELATIONS = [
  'Uncle', 'Aunt', 'Grandfather', 'Grandmother', 'Brother', 'Sister', 'Other',
].map((r) => ({ value: r, label: r }));

export const todayISO = () => new Date().toISOString().split('T')[0];

export const INITIAL_ENROLLMENT_FORM = () => ({
  // Step 1
  name: '', email: '', dateOfBirth: '', gender: '', phone: '',
  bloodGroup: '', religion: '', nationality: '', address: '',
  // Step 2
  fatherName: '', fatherPhone: '', fatherOccupation: '', fatherCnic: '',
  motherName: '', motherPhone: '',
  guardianName: '', guardianRelation: '', emergencyPhone: '',
  createParentAccount: 'yes', portalGuardian: 'father', guardianEmail: '', guardianMobile: '', existingParentId: '',
  // Step 3
  studentId: '', rollNumber: '', class: '', sectionId: '',
  enrollmentDate: todayISO(), status: 'active',
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s-]{10,15}$/;
const CNIC_RE = /^\d{5}-\d{7}-\d{1}$/;

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export const validatePhoto = (file) => {
  if (!file || typeof file === 'string' || typeof file.size !== 'number') {
    return 'A student profile photo is required';
  }
  const mime = String(file.type || '').toLowerCase();
  if (!PHOTO_TYPES.includes(mime)) return 'Only JPG, JPEG, PNG or WEBP images are allowed';
  if (file.size > PHOTO_MAX_BYTES) return 'Photo must be 5 MB or smaller';
  return '';
};

/** Returns an { field: message } map for one step (empty = valid). */
export const validateStep = (stepIndex, f, { photo, selectedClass } = {}) => {
  const e = {};
  if (stepIndex === 0) {
    const photoError = validatePhoto(photo);
    if (photoError) e.avatar = photoError;
    if (!f.name.trim()) e.name = 'Full name is required';
    else if (f.name.trim().length < 2 || f.name.trim().length > 50) e.name = 'Name must be 2-50 characters';
    if (!f.email.trim()) e.email = 'Email address is required';
    else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
    if (!f.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
    else if (new Date(f.dateOfBirth) > new Date()) e.dateOfBirth = 'Date of birth cannot be in the future';
    if (!f.gender) e.gender = 'Gender is required';
    if (f.phone && !PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number';
  }
  if (stepIndex === 1) {
    if (!f.fatherName.trim()) e.fatherName = "Father's name is required";
    if (!f.fatherPhone.trim()) e.fatherPhone = "Father's phone is required";
    else if (!PHONE_RE.test(f.fatherPhone.trim())) e.fatherPhone = 'Enter a valid phone number';
    if (f.fatherCnic && !CNIC_RE.test(f.fatherCnic.trim())) e.fatherCnic = 'Use format 12345-6789012-3';
    if (f.motherPhone && !PHONE_RE.test(f.motherPhone.trim())) e.motherPhone = 'Enter a valid phone number';
    if (f.emergencyPhone && !PHONE_RE.test(f.emergencyPhone.trim())) e.emergencyPhone = 'Enter a valid phone number';
    if ((f.guardianRelation || f.emergencyPhone) && !f.guardianName.trim()) e.guardianName = 'Contact name is required';
  }
  if (stepIndex === 2) {
    if (!f.studentId.trim()) e.studentId = 'Student ID is required';
    if (!f.rollNumber.trim()) e.rollNumber = 'Roll number is required';
    if (!f.class) e.class = 'Please select a class';
    else if (selectedClass) {
      const hasSections = (selectedClass.sections || []).length > 0;
      if (hasSections && !f.sectionId) e.sectionId = 'Please select a section';
      const cap = Number(selectedClass.capacity) || 0;
      const enrolled = (selectedClass.students || []).length;
      if (cap > 0 && enrolled >= cap) e.class = `This class is full (${enrolled}/${cap})`;
    }
    if (!f.enrollmentDate) e.enrollmentDate = 'Enrollment date is required';
    if (!f.status) e.status = 'Status is required';
  }
  return e;
};

/** Which step owns a given server-side field error. */
export const FIELD_TO_STEP = {
  avatar: 0, name: 0, email: 0, dateOfBirth: 0, gender: 0, phone: 0, bloodGroup: 0,
  religion: 0, nationality: 0, address: 0,
  fatherName: 1, fatherPhone: 1, fatherOccupation: 1, fatherCnic: 1, motherName: 1,
  motherPhone: 1, guardianName: 1, guardianRelation: 1, emergencyPhone: 1,
  studentId: 2, rollNumber: 2, class: 2, sectionId: 2, enrollmentDate: 2, status: 2,
};

const PHOTO_ERROR_RE = /\b(avatar|photo|image|multer|cloudinary|unexpected field|file too large|unsupported.*type)\b/i;

const sanitizeServerText = (raw) => {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /^<!doctype|^<html/i.test(trimmed)) return '';
  return trimmed.slice(0, 260);
};

/**
 * Classifies an enrollment POST error into field errors, target step navigation,
 * ambiguity (whether the record may already exist), and a safe display message.
 */
export const classifyEnrollmentError = (err) => {
  const status = err?.response?.status ?? null;
  const data = err?.response?.data;

  if (!err?.response) {
    return {
      status: null,
      message: 'Network or timeout error while submitting enrollment. Confirm the student was not already created before retrying.',
      fieldErrors: {},
      targetStep: null,
      isPhotoError: false,
      isAmbiguous: true,
    };
  }

  const fieldErrors = {};
  if (data?.errors) {
    if (Array.isArray(data.errors)) {
      data.errors.forEach((item) => {
        const key = item?.field || item?.path || item?.param;
        const msg = item?.message || item?.msg;
        if (key && msg) fieldErrors[key] = msg;
      });
    } else if (typeof data.errors === 'object') {
      Object.entries(data.errors).forEach(([k, v]) => {
        if (typeof v === 'string' && v) fieldErrors[k] = v;
      });
    }
  }

  if (data?.field && typeof data?.message === 'string' && data.message) {
    fieldErrors[data.field] = data.message;
  }

  const rawText = sanitizeServerText(data?.message || data?.error || (typeof data === 'string' ? data : ''));

  if (status === 413) {
    const msg = 'Uploaded photo exceeds the server payload size limit (~4.5 MB). Please choose a smaller JPG, PNG, or WEBP photo.';
    fieldErrors.avatar = fieldErrors.avatar || msg;
    return {
      status,
      message: msg,
      fieldErrors,
      targetStep: 0,
      isPhotoError: true,
      isAmbiguous: false,
    };
  }

  if (status === 415) {
    const msg = rawText || 'Unsupported photograph format. Please upload a valid JPG, PNG, or WEBP image.';
    fieldErrors.avatar = fieldErrors.avatar || msg;
    return {
      status,
      message: msg,
      fieldErrors,
      targetStep: 0,
      isPhotoError: true,
      isAmbiguous: false,
    };
  }

  const isClientValidation = status === 400 || status === 422;
  const mentionsPhoto = PHOTO_ERROR_RE.test(rawText);

  if (isClientValidation && mentionsPhoto && !fieldErrors.avatar) {
    fieldErrors.avatar = rawText || 'Please review and re-select the student photograph.';
  }

  const firstKnownField = Object.keys(fieldErrors).find((f) => FIELD_TO_STEP[f] !== undefined);
  const targetStep = firstKnownField !== undefined ? FIELD_TO_STEP[firstKnownField] : null;
  const isPhotoError = Boolean(fieldErrors.avatar) || mentionsPhoto;

  let fallback = 'Enrollment failed. Please try again.';
  if (status === 401 || status === 403) {
    fallback = 'Your admin session has expired or lacks permission. Please sign in again.';
  } else if (status >= 500) {
    fallback = isPhotoError
      ? 'Server failed while processing the student photograph. Verify Student Directory before retrying.'
      : 'Server error while saving enrollment. Verify Student Directory before retrying.';
  }

  return {
    status,
    message: rawText || fallback,
    fieldErrors,
    targetStep,
    isPhotoError,
    isAmbiguous: status >= 500,
  };
};
