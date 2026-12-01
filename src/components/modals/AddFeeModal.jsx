// frontend/src/components/modals/AddFeeModal.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiUser,
  FiDollarSign,
  FiFileText,
  FiAlertCircle,
  FiInfo,
  FiSave,
  FiRefreshCw,
  FiTrendingUp,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiUsers,
} from 'react-icons/fi';
import { formatCurrency } from '../../utils/helpers';
import api from '../../utils/api';

// School fee periods (no semesters - this is a school, not a university)
const FEE_PERIODS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly (3 Months)' },
  { value: 'half_yearly', label: 'Half-Yearly (6 Months)' },
  { value: 'annual', label: 'Annual (Full Year)' },
];

// School session starts in April: Apr 2026 - Mar 2027 => "2026-2027"
const getDefaultAcademicYear = () => {
  const now = new Date();
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return `${start}-${start + 1}`;
};

// ============================================
// Calendar-style academic year picker
// ============================================
const AcademicYearPicker = ({ value, onChange, hasError }) => {
  const [open, setOpen] = useState(false);
  const selectedStart = value ? parseInt(value.split('-')[0], 10) : null;
  const [windowStart, setWindowStart] = useState(
    (selectedStart || new Date().getFullYear()) - 3
  );
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const years = Array.from({ length: 8 }, (_, i) => windowStart + i);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full px-4 py-2.5 rounded-xl border text-left flex items-center justify-between bg-white dark:bg-[#111827] text-slate-900 dark:text-white transition-all duration-200
          ${
            hasError
              ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
          }`}
      >
        <span className={value ? '' : 'text-slate-400'}>
          {value || 'Select academic year'}
        </span>
        <FiCalendar className="text-slate-400" />
      </button>

      {open && (
        <div className="absolute z-20 mt-2 w-full min-w-[280px] bg-white dark:bg-[#162033] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => setWindowStart((y) => y - 8)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Earlier years"
            >
              <FiChevronLeft />
            </button>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {years[0]} - {years[years.length - 1] + 1}
            </span>
            <button
              type="button"
              onClick={() => setWindowStart((y) => y + 8)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Later years"
            >
              <FiChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {years.map((y) => {
              const label = `${y}-${y + 1}`;
              const active = label === value;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => {
                    onChange(label);
                    setOpen(false);
                  }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const AddFeeModal = ({
  isOpen,
  onClose,
  onSubmit,
  classes = [],
  loading = false,
  initialData = null,
}) => {
  const emptyForm = () => ({
    classId: '',
    section: '',
    student: '', // '' = nothing chosen, 'all' = whole class/section, or one student id
    feeType: 'tuition',
    amount: '',
    dueDate: '',
    academicYear: getDefaultAcademicYear(),
    feePeriod: 'annual',
    remarks: '',
  });

  const [formData, setFormData] = useState(emptyForm());
  const [classStudents, setClassStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Load only the students of the selected class
  useEffect(() => {
    if (!formData.classId) {
      setClassStudents([]);
      return;
    }
    let cancelled = false;
    const loadStudents = async () => {
      setStudentsLoading(true);
      try {
        const response = await api.get('/api/students', {
          params: { class: formData.classId, status: 'active', limit: 500 },
        });
        if (!cancelled) setClassStudents(response.data.students || []);
      } catch (err) {
        console.error('Error loading class students:', err);
        if (!cancelled) setClassStudents([]);
      } finally {
        if (!cancelled) setStudentsLoading(false);
      }
    };
    loadStudents();
    return () => {
      cancelled = true;
    };
  }, [formData.classId]);

  // Sections that actually have students in this class
  const sectionOptions = useMemo(() => {
    const set = new Set();
    classStudents.forEach((s) => {
      if (s.section && typeof s.section === 'string') set.add(s.section);
    });
    return Array.from(set).sort();
  }, [classStudents]);

  const filteredStudents = useMemo(
    () =>
      formData.section
        ? classStudents.filter((s) => s.section === formData.section)
        : classStudents,
    [classStudents, formData.section]
  );

  const selectedStudent =
    formData.student && formData.student !== 'all'
      ? classStudents.find((s) => s._id === formData.student) || null
      : null;

  const isBulk = formData.student === 'all';
  const recipientCount = isBulk
    ? filteredStudents.length
    : formData.student
    ? 1
    : 0;

  useEffect(() => {
    if (initialData) {
      setFormData({
        classId: initialData.class?._id || initialData.class || '',
        section: '',
        student: initialData.student || '',
        feeType: initialData.feeType || 'tuition',
        amount: initialData.amount || '',
        dueDate: initialData.dueDate || '',
        academicYear: initialData.academicYear || getDefaultAcademicYear(),
        feePeriod: initialData.feePeriod || 'annual',
        remarks: initialData.remarks || '',
      });
    }
  }, [initialData]);

  // Clear the form every time the modal is closed
  useEffect(() => {
    if (!isOpen) {
      setFormData(emptyForm());
      setErrors({});
      setTouched({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleClassSelect = (classId) => {
    // changing class resets section + student
    setFormData({ ...formData, classId, section: '', student: '' });
    setErrors({ ...errors, classId: '', student: '' });
  };

  const handleSectionSelect = (section) => {
    setFormData({ ...formData, section, student: '' });
  };

  const handleStudentSelect = (studentId) => {
    setFormData({ ...formData, student: studentId });
    setErrors({ ...errors, student: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched({ ...touched, [name]: true });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.classId) newErrors.classId = 'Please select a class';
    if (!formData.student)
      newErrors.student = 'Please select a student or "All Students"';
    if (formData.student === 'all' && filteredStudents.length === 0)
      newErrors.student = 'This class/section has no active students';
    if (!formData.feeType) newErrors.feeType = 'Fee type is required';
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.dueDate) newErrors.dueDate = 'Due date is required';
    if (!formData.academicYear)
      newErrors.academicYear = 'Academic year is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const common = {
      feeType: formData.feeType,
      amount: parseFloat(formData.amount),
      dueDate: formData.dueDate,
      academicYear: formData.academicYear,
      feePeriod: formData.feePeriod || 'annual',
      remarks: formData.remarks || '',
    };

    if (isBulk) {
      onSubmit({
        mode: 'bulk',
        classId: formData.classId,
        ...(formData.section ? { section: formData.section } : {}),
        ...common,
      });
    } else {
      onSubmit({ mode: 'single', student: formData.student, ...common });
    }
  };

  const handleReset = () => {
    setFormData(emptyForm());
    setErrors({});
    setTouched({});
  };

  const totalFee = parseFloat(formData.amount) || 0;
  const grandTotal = totalFee * (recipientCount || 1);

  const feeTypes = [
    { value: 'tuition', label: 'Tuition Fee' },
    { value: 'transport', label: 'Transport Fee' },
    { value: 'library', label: 'Library Fee' },
    { value: 'lab', label: 'Lab Fee' },
    { value: 'exam', label: 'Examination Fee' },
    { value: 'admission', label: 'Admission Fee' },
    { value: 'other', label: 'Other Charges' },
  ];

  const isFormValid = () => {
    return (
      formData.classId &&
      formData.student &&
      formData.feeType &&
      formData.amount &&
      formData.dueDate &&
      formData.academicYear
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          onClick={onClose}
        />

        <div className="flex min-h-full items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-fee-dialog-title"
            className="relative w-full max-w-6xl max-h-[95vh] overflow-y-auto bg-white dark:bg-[#162033] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#162033]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 rounded-t-2xl p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 rounded-xl">
                    <FiFileText className="text-xl" />
                  </div>
                  <div>
                    <h2 id="add-fee-dialog-title" className="text-xl font-bold text-slate-900 dark:text-white">
                      {initialData ? 'Edit Fee' : 'Add Fee'}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {initialData
                        ? 'Update existing fee record'
                        : 'Issue a fee voucher to one student or a whole class'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close add fee dialog"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <FiX className="text-xl" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Student Info */}
                  <div className="bg-white dark:bg-[#162033] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-900/60 px-4 md:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                      <FiUser className="text-indigo-600 dark:text-indigo-400" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        Student Information
                      </h3>
                    </div>
                    <div className="p-4 md:p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Step 1: Class */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Class <span className="text-rose-500">*</span>
                          </label>
                          <select
                            name="classId"
                            value={formData.classId}
                            onChange={(e) => handleClassSelect(e.target.value)}
                            onBlur={handleBlur}
                            className={`w-full px-4 py-2.5 rounded-xl border transition-all duration-200 bg-white dark:bg-[#111827] text-slate-900 dark:text-white
                              ${
                                errors.classId
                                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                                  : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                              }`}
                          >
                            <option value="">Select a class...</option>
                            {classes?.map((cls) => (
                              <option key={cls._id} value={cls._id}>
                                {cls.name}
                              </option>
                            ))}
                          </select>
                          {errors.classId && (
                            <p className="mt-1.5 text-sm text-rose-500 flex items-center gap-1">
                              <FiAlertCircle /> {errors.classId}
                            </p>
                          )}
                        </div>

                        {/* Step 2: Section (only if this class has sections) */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Section
                          </label>
                          <select
                            name="section"
                            value={formData.section}
                            onChange={(e) => handleSectionSelect(e.target.value)}
                            disabled={!formData.classId || sectionOptions.length === 0}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white dark:bg-[#111827] text-slate-900 dark:text-white disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <option value="">All Sections</option>
                            {sectionOptions.map((sec) => (
                              <option key={sec} value={sec}>
                                Section {sec}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Step 3: Student (or All) */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Student <span className="text-rose-500">*</span>
                        </label>
                        <select
                          name="student"
                          value={formData.student}
                          onChange={(e) => handleStudentSelect(e.target.value)}
                          onBlur={handleBlur}
                          disabled={!formData.classId || studentsLoading}
                          className={`w-full px-4 py-2.5 rounded-xl border transition-all duration-200 bg-white dark:bg-[#111827] text-slate-900 dark:text-white disabled:opacity-60 disabled:cursor-not-allowed
                            ${
                              errors.student
                                ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                                : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                            }`}
                        >
                          <option value="">
                            {!formData.classId
                              ? 'Select a class first...'
                              : studentsLoading
                              ? 'Loading students...'
                              : 'Select a student...'}
                          </option>
                          {formData.classId && filteredStudents.length > 0 && (
                            <option value="all">
                              ★ All Students ({filteredStudents.length})
                            </option>
                          )}
                          {filteredStudents.map((student) => (
                            <option key={student._id} value={student._id}>
                              {student.user?.name || 'Unknown'} - Roll{' '}
                              {student.rollNumber || 'N/A'}
                            </option>
                          ))}
                        </select>
                        {errors.student && (
                          <p className="mt-1.5 text-sm text-rose-500 flex items-center gap-1">
                            <FiAlertCircle /> {errors.student}
                          </p>
                        )}
                        {formData.classId &&
                          !studentsLoading &&
                          filteredStudents.length === 0 && (
                            <p className="mt-1.5 text-sm text-amber-600 dark:text-amber-400">
                              No active students found in this class.
                            </p>
                          )}
                      </div>

                      {isBulk && filteredStudents.length > 0 && (
                        <div className="flex items-start gap-3 rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50 dark:bg-indigo-950/30 p-3.5 text-sm text-indigo-800 dark:text-indigo-200">
                          <FiUsers className="mt-0.5 flex-shrink-0" />
                          <span>
                            Bulk mode: a separate voucher will be issued to each of the{' '}
                            <strong>{filteredStudents.length}</strong> students
                            {formData.section ? ` of Section ${formData.section}` : ''}.
                          </span>
                        </div>
                      )}

                      {selectedStudent && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-slate-50 dark:bg-[#111827] rounded-xl p-4 border border-slate-200/80 dark:border-slate-800"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-sm">
                              {selectedStudent.user?.name?.charAt(0) || 'S'}
                            </div>
                            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  Name
                                </p>
                                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                                  {selectedStudent.user?.name || 'Unknown'}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  Roll Number
                                </p>
                                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                                  {selectedStudent.rollNumber || 'N/A'}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  Class
                                </p>
                                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                                  {selectedStudent.class?.name || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Fee Info */}
                  <div className="bg-white dark:bg-[#162033] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-900/60 px-4 md:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                      <FiDollarSign className="text-emerald-600 dark:text-emerald-400" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        Fee Information
                      </h3>
                    </div>
                    <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Fee Type <span className="text-rose-500">*</span>
                        </label>
                        <select
                          name="feeType"
                          value={formData.feeType}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
                        >
                          {feeTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Amount <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium text-sm">
                            Rs.
                          </span>
                          <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="0"
                            min="0"
                            className={`w-full pl-12 pr-4 py-2.5 rounded-xl border transition-all duration-200 bg-white dark:bg-[#111827] text-slate-900 dark:text-white
                              ${
                                errors.amount && touched.amount
                                  ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                                  : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                              }`}
                          />
                        </div>
                        {errors.amount && touched.amount && (
                          <p className="mt-1.5 text-sm text-rose-500 flex items-center gap-1">
                            <FiAlertCircle /> {errors.amount}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Academic Year <span className="text-rose-500">*</span>
                        </label>
                        <AcademicYearPicker
                          value={formData.academicYear}
                          onChange={(val) => {
                            setFormData({ ...formData, academicYear: val });
                            setErrors({ ...errors, academicYear: '' });
                          }}
                          hasError={!!(errors.academicYear && touched.academicYear)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Fee Period
                        </label>
                        <select
                          name="feePeriod"
                          value={formData.feePeriod}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
                        >
                          {FEE_PERIODS.map((period) => (
                            <option key={period.value} value={period.value}>
                              {period.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Due Date <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="dueDate"
                          value={formData.dueDate}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={`w-full px-4 py-2.5 rounded-xl border transition-all duration-200 bg-white dark:bg-[#111827] text-slate-900 dark:text-white
                            ${
                              errors.dueDate && touched.dueDate
                                ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                                : 'border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                            }`}
                        />
                        {errors.dueDate && touched.dueDate && (
                          <p className="mt-1.5 text-sm text-rose-500 flex items-center gap-1">
                            <FiAlertCircle /> {errors.dueDate}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="bg-white dark:bg-[#162033] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-900/60 px-4 md:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                      <FiFileText className="text-indigo-600 dark:text-indigo-400" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        Notes
                      </h3>
                    </div>
                    <div className="p-4 md:p-6">
                      <textarea
                        name="remarks"
                        value={formData.remarks}
                        onChange={handleChange}
                        rows="3"
                        placeholder="Enter any additional remarks..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white dark:bg-[#111827] text-slate-900 dark:text-white resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="lg:col-span-1">
                  <div className="sticky top-4 space-y-4">
                    <div className="bg-slate-900 dark:bg-slate-950 rounded-xl shadow-lg p-6 text-white border border-slate-800">
                      <h4 className="text-sm font-semibold text-indigo-300 mb-4 flex items-center gap-2">
                        <FiTrendingUp /> Fee Summary
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm border-b border-slate-800 pb-2.5">
                          <span className="text-slate-400">Fee per Student</span>
                          <span className="font-medium text-slate-200">
                            {formatCurrency(totalFee)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm border-b border-slate-800 pb-2.5">
                          <span className="text-slate-400">Vouchers</span>
                          <span className="font-medium text-slate-200">
                            {recipientCount}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg font-bold pt-2.5 border-t border-slate-800">
                          <span>Grand Total</span>
                          <span className="text-indigo-300">{formatCurrency(grandTotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-1">
                          <span className="text-slate-400">Remaining</span>
                          <span className="font-medium text-slate-200">
                            {formatCurrency(grandTotal)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Status</span>
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Pending
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#162033] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                        <FiInfo className="text-indigo-600 dark:text-indigo-400" /> Quick Info
                      </h4>
                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-slate-400">
                            Issuing To
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {isBulk
                              ? `${recipientCount} students`
                              : selectedStudent
                              ? '1 student'
                              : 'None'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-slate-400">
                            Fee Type
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white capitalize">
                            {formData.feeType || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white/95 dark:bg-[#162033]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 rounded-b-2xl p-4 md:p-6 flex flex-wrap gap-3 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-colors flex items-center gap-2"
                >
                  <FiRefreshCw /> Reset
                </button>
                <button
                  type="submit"
                  disabled={loading || !isFormValid()}
                  className="px-6 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave />{' '}
                      {initialData
                        ? 'Update Fee'
                        : isBulk
                        ? `Issue ${recipientCount} Vouchers`
                        : 'Issue Voucher'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default AddFeeModal;
