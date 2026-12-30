import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FiAlertTriangle, FiArrowLeft, FiArrowRight, FiCheckCircle, FiCopy, FiUserPlus, FiUsers } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import EnrollmentStepper from '../../components/students/enrollment/EnrollmentStepper';
import StudentPersonalStep from '../../components/students/enrollment/StudentPersonalStep';
import ParentInformationStep from '../../components/students/enrollment/ParentInformationStep';
import AcademicEnrollmentStep from '../../components/students/enrollment/AcademicEnrollmentStep';
import EnrollmentReviewStep from '../../components/students/enrollment/EnrollmentReviewStep';
import { StepHeader } from '../../components/students/enrollment/StepShell';
import {
  ENROLLMENT_STEPS, INITIAL_ENROLLMENT_FORM, validateStep, FIELD_TO_STEP, classifyEnrollmentError,
} from '../../components/students/enrollment/enrollmentConfig';
import api from '../../utils/api';

const EnrollStudent = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState([]);
  const [form, setForm] = useState(INITIAL_ENROLLMENT_FORM);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});

  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState('');

  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [ambiguousFailure, setAmbiguousFailure] = useState(false);
  const submittingRef = useRef(false);

  const selectedClass = useMemo(() => classes.find((c) => c._id === form.class) || null, [classes, form.class]);

  const dirty = useMemo(() => {
    const base = INITIAL_ENROLLMENT_FORM();
    return !!photo || Object.keys(base).some((k) => k !== 'enrollmentDate' && k !== 'status' && form[k] !== base[k]);
  }, [form, photo]);

  const loadClasses = useCallback(async () => {
    setClassesError('');
    try {
      const res = await api.get('/api/classes');
      setClasses((res.data.classes || []).filter((c) => c._id && c.status !== 'archived'));
    } catch (err) {
      setClassesError(err.response?.data?.message || 'Failed to load classes');
    } finally {
      setClassesLoading(false);
    }
  }, []);

  const retryClasses = useCallback(() => {
    setClassesLoading(true);
    loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    let active = true;
    api.get('/api/classes')
      .then((res) => {
        if (!active) return;
        setClasses((res.data.classes || []).filter((c) => c._id && c.status !== 'archived'));
      })
      .catch((err) => {
        if (!active) return;
        setClassesError(err.response?.data?.message || 'Failed to load classes');
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });
    return () => { active = false; };
  }, []);

  // Warn before closing/reloading with unsaved data
  useEffect(() => {
    if (!dirty || result) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty, result]);

  const setField = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
    setSubmitError(null);
  }, []);

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const handlePhoto = (file) => {
    setPhoto(file);
    setErrors((prev) => ({ ...prev, avatar: '' }));
    setSubmitError(null);
  };

  const markCompleted = (i) => setCompleted((prev) => (prev.includes(i) ? prev : [...prev, i]));

  const focusFirstError = useCallback((errorMap) => {
    const firstKey = Object.keys(errorMap || {})[0];
    if (!firstKey) return;
    requestAnimationFrame(() => {
      const target =
        document.querySelector(`[name="${firstKey}"]`) ||
        document.querySelector(`[data-field="${firstKey}"]`) ||
        document.querySelector('[aria-invalid="true"]');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.focus?.({ preventScroll: true });
      }
    });
  }, []);

  /** Validate one step locally; returns true when valid. */
  const runStepValidation = (i) => {
    const e = validateStep(i, form, { photo, selectedClass });
    setErrors((prev) => ({ ...prev, ...e }));
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields to continue');
      focusFirstError(e);
      return false;
    }
    return true;
  };

  /** Server-side uniqueness / capacity check before leaving the academic step. */
  const checkAvailability = async () => {
    setChecking(true);
    try {
      await api.get('/api/students/enroll/check', {
        params: {
          class: form.class,
          sectionId: form.sectionId || undefined,
          studentId: form.studentId.trim(),
          rollNumber: form.rollNumber.trim(),
          email: form.email.trim(),
        },
      });
      return true;
    } catch (err) {
      const { field, message } = err.response?.data || {};
      const msg = message || 'Could not verify enrollment details';
      if (field && FIELD_TO_STEP[field] !== undefined) {
        setErrors((prev) => ({ ...prev, [field]: msg }));
        if (FIELD_TO_STEP[field] !== 2) setStep(FIELD_TO_STEP[field]);
        focusFirstError({ [field]: msg });
      }
      toast.error(msg);
      return false;
    } finally {
      setChecking(false);
    }
  };

  const goNext = async () => {
    if (!runStepValidation(step)) return;
    if (step === 2 && !(await checkAvailability())) return;
    markCompleted(step);
    setStep((s) => Math.min(s + 1, ENROLLMENT_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const goToStep = async (target) => {
    if (target <= step) { setStep(target); return; }
    // Moving forward via the stepper: every step in between must be valid
    for (let i = step; i < target; i += 1) {
      const e = validateStep(i, form, { photo, selectedClass });
      if (Object.keys(e).length) {
        setErrors((prev) => ({ ...prev, ...e }));
        setStep(i);
        toast.error('Complete this step before moving on');
        focusFirstError(e);
        return;
      }
      markCompleted(i);
    }
    setStep(target);
  };

  const buildFormData = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'string' ? v.trim() : v));
    if (photo instanceof Blob) fd.append('avatar', photo, photo.name || 'avatar');
    return fd;
  };

  /** Verifies via read-only check whether a previous ambiguous attempt already created the student. */
  const verifyNotAlreadyCreated = async () => {
    try {
      await api.get('/api/students/enroll/check', {
        params: {
          class: form.class,
          sectionId: form.sectionId || undefined,
          studentId: form.studentId.trim(),
          rollNumber: form.rollNumber.trim(),
          email: form.email.trim(),
        },
      });
      return true;
    } catch (err) {
      const { field, message } = err.response?.data || {};
      const conflictMsg = message || 'A student with these enrollment details may already exist. Please check Student Directory before submitting again.';
      setSubmitError({ status: err.response?.status || null, message: conflictMsg, isAmbiguous: false, isPhotoError: false });
      if (field && FIELD_TO_STEP[field] !== undefined) {
        setErrors((prev) => ({ ...prev, [field]: conflictMsg }));
      }
      toast.error(conflictMsg);
      return false;
    }
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;

    // Re-validate everything including actual File/Blob presence for avatar
    for (let i = 0; i < 3; i += 1) {
      const e = validateStep(i, form, { photo, selectedClass });
      if (i === 0 && photo && !(photo instanceof Blob)) {
        e.avatar = 'Invalid photograph file reference. Please re-select the photo.';
      }
      if (Object.keys(e).length) {
        setErrors((prev) => ({ ...prev, ...e }));
        setStep(i);
        toast.error('Some required information is missing');
        focusFirstError(e);
        return;
      }
    }

    submittingRef.current = true;
    setSubmitting(true);
    setProgress(0);
    setSubmitError(null);

    try {
      // Prevent duplicate enrollment when retrying after an earlier network/5xx ambiguity
      if (ambiguousFailure) {
        const okToProceed = await verifyNotAlreadyCreated();
        if (!okToProceed) return;
      }

      const res = await api.post('/api/students/enroll', buildFormData(), {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total));
        },
      });
      setAmbiguousFailure(false);
      setResult(res.data);
      toast.success('Student enrolled successfully');
    } catch (err) {
      const info = classifyEnrollmentError(err);
      setAmbiguousFailure(info.isAmbiguous);
      setSubmitError(info);

      if (Object.keys(info.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...info.fieldErrors }));
      }
      if (info.targetStep !== null) {
        setStep(info.targetStep);
        focusFirstError(info.fieldErrors);
      }
      toast.error(info.message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setForm(INITIAL_ENROLLMENT_FORM());
    setPhoto(null);
    setErrors({});
    setSubmitError(null);
    setAmbiguousFailure(false);
    setCompleted([]);
    setStep(0);
    setResult(null);
    retryClasses();
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(result.temporaryPassword);
      toast.success('Password copied');
    } catch {
      toast.error('Could not copy. Select and copy it manually.');
    }
  };

  const meta = ENROLLMENT_STEPS[step];
  const isLast = step === ENROLLMENT_STEPS.length - 1;

  if (result) {
    const s = result.student;
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <div className="card p-6 sm:p-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center">
            <FiCheckCircle className="text-3xl" />
          </div>
          <h1 className="mt-5 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">Enrollment Complete</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {s?.user?.name} has been enrolled in {s?.class?.name}{s?.section ? ` — Section ${s.section}` : ''}.
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827]/60 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between gap-4"><span className="text-slate-500">Student ID</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{s?.studentId}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500">Login email</span><span className="font-semibold text-slate-900 dark:text-slate-100 break-all text-right">{s?.user?.email}</span></div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-500">Temporary password</span>
              <span className="flex items-center gap-2">
                <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">{result.temporaryPassword}</code>
                <button type="button" onClick={copyPassword} aria-label="Copy temporary password" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"><FiCopy /></button>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              {result.emailSent ? 'A welcome email with these credentials was sent to the student.' : 'The welcome email could not be sent — share these credentials with the student directly. This password is shown only once.'}
            </p>
            {result.parentAccount && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1 text-slate-900 dark:text-slate-100">
                {result.parentAccount.error ? (
                  <p className="text-amber-600">{result.parentAccount.error}</p>
                ) : (
                  <>
                    <p>Parent ID: <code className="font-mono font-semibold">{result.parentAccount.parentId}</code></p>
                    {result.parentAccount.linked ? (
                      <p>Student linked to the existing parent account.</p>
                    ) : (
                      <p>Parent temporary password: <code className="font-mono font-semibold">{result.parentAccount.temporaryPassword}</code>. The parent can sign in with the Parent ID. It is shown only once. {result.parentAccount.emailSent ? 'These details were also emailed to the parent.' : 'No email was sent to the parent.'}</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="primary" icon={FiUsers} onClick={() => navigate('/admin/students')}>View in Student Directory</Button>
            <Button variant="secondary" icon={FiUserPlus} onClick={resetWizard}>Enroll Another Student</Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enroll Student"
        subtitle="Complete the steps below to admit a new student to your school."
        breadcrumbs={[{ label: 'Students', to: '/admin/students' }, { label: 'Enroll Student' }]}
      />

      <EnrollmentStepper currentStep={step} completedSteps={completed} onStepClick={goToStep} disabled={submitting || checking} />

      <div className="card p-5 sm:p-8">
        <StepHeader index={step} total={ENROLLMENT_STEPS.length} icon={meta.icon} title={meta.title} description={meta.description} />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            {step === 0 && <StudentPersonalStep form={form} errors={errors} onChange={handleChange} photo={photo} onPhotoChange={handlePhoto} />}
            {step === 1 && <ParentInformationStep form={form} errors={errors} onChange={handleChange} />}
            {step === 2 && (
              <AcademicEnrollmentStep
                form={form} errors={errors} onChange={handleChange} setField={setField}
                classes={classes} classesLoading={classesLoading} classesError={classesError}
                onRetry={retryClasses} selectedClass={selectedClass}
              />
            )}
            {step === 3 && <EnrollmentReviewStep form={form} photo={photo} selectedClass={selectedClass} onEdit={goToStep} submitting={submitting} />}
          </motion.div>
        </AnimatePresence>

        {submitting && (
          <div className="mt-5" aria-live="polite">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{progress < 100 ? 'Uploading photo and details…' : 'Creating student account…'}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {submitError && !submitting && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-sm text-rose-800 dark:text-rose-200">
              <FiAlertTriangle className="text-rose-600 dark:text-rose-400 text-base mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">
                  Submission failed{submitError.status ? ` (HTTP ${submitError.status})` : ''}
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">{submitError.message}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {step !== 0 && (
                <button
                  type="button"
                  onClick={() => { setStep(0); focusFirstError({ avatar: 'Check photo' }); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 hover:bg-rose-100/60 dark:hover:bg-slate-700 transition-colors"
                >
                  Edit Photo (Step 1)
                </button>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <Button variant="secondary" icon={FiArrowLeft} onClick={goBack} disabled={step === 0 || submitting} className="w-full sm:w-auto">
            Previous
          </Button>
          {isLast ? (
            <Button variant="success" size="lg" icon={FiCheckCircle} onClick={handleSubmit} loading={submitting} className="w-full sm:w-auto">
              Confirm & Enroll Student
            </Button>
          ) : (
            <Button variant="primary" icon={FiArrowRight} iconPosition="right" onClick={goNext} loading={checking} className="w-full sm:w-auto">
              Continue
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnrollStudent;
