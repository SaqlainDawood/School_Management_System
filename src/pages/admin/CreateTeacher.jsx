import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiArrowLeft, FiArrowRight, FiCheckCircle, FiUserPlus, FiUsers, FiMail, FiAlertTriangle,
  FiFileText, FiRefreshCw, FiLoader,
} from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import { StepHeader } from '../../components/students/enrollment/StepShell';
import TeacherRegistrationStepper from '../../components/teachers/registration/TeacherRegistrationStepper';
import TeacherPersonalStep from '../../components/teachers/registration/TeacherPersonalStep';
import TeacherProfessionalStep from '../../components/teachers/registration/TeacherProfessionalStep';
import TeacherEmploymentStep from '../../components/teachers/registration/TeacherEmploymentStep';
import TeacherAcademicAssignmentStep from '../../components/teachers/registration/TeacherAcademicAssignmentStep';
import TeacherReviewStep from '../../components/teachers/registration/TeacherReviewStep';
import {
  TEACHER_STEPS, INITIAL_TEACHER_FORM, validateTeacherStep, TEACHER_FIELD_TO_STEP, resolveDesignation,
} from '../../components/teachers/registration/teacherRegistrationConfig';
import api from '../../utils/api';

const LAST_STEP = TEACHER_STEPS.length - 1;
const SKIP_KEYS = new Set(['classIds', 'assignments', 'designation', 'designationOther']);

const CreateTeacher = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState([]);
  const [form, setForm] = useState(INITIAL_TEACHER_FORM);
  const [photo, setPhoto] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [errors, setErrors] = useState({});

  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState('');
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [academicLoading, setAcademicLoading] = useState(true);
  const [academicError, setAcademicError] = useState('');
  const [suggestedId, setSuggestedId] = useState('');

  const [conflictInfo, setConflictInfo] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [docStatus, setDocStatus] = useState({});
  const [resending, setResending] = useState(false);
  const submittingRef = useRef(false);
  const idPrefilled = useRef(false);

  const dirty = useMemo(() => {
    const base = INITIAL_TEACHER_FORM();
    const keys = Object.keys(base).filter((k) => !['joinDate', 'status', 'country', 'salaryCurrency', 'experienceYears', 'teacherId'].includes(k));
    return !!photo || documents.length > 0 || keys.some((k) => JSON.stringify(form[k]) !== JSON.stringify(base[k]));
  }, [form, photo, documents]);

  // ---------- Data loading (all dynamic, no hardcoded records) ----------
  const fetchDepartments = useCallback(async () => {
    setDepartmentsLoading(true);
    setDepartmentsError('');
    try {
      const res = await api.get('/api/coordinator/departments');
      setDepartments((res.data.departments || []).filter((d) => d._id && d.isActive !== false));
    } catch (err) {
      setDepartmentsError(err.response?.data?.message || 'Failed to load departments');
    } finally {
      setDepartmentsLoading(false);
    }
  }, []);

  const fetchAcademic = useCallback(async () => {
    setAcademicLoading(true);
    setAcademicError('');
    try {
      const [cRes, sRes] = await Promise.all([api.get('/api/classes'), api.get('/api/subjects')]);
      setClasses((cRes.data.classes || []).filter((c) => c._id && (!c.status || c.status === 'active') && c.isActive !== false));
      setSubjects((sRes.data.subjects || []).filter((s) => s._id && s.isActive !== false));
    } catch (err) {
      setAcademicError(err.response?.data?.message || 'Failed to load classes and subjects');
    } finally {
      setAcademicLoading(false);
    }
  }, []);

  const fetchMeta = useCallback(async () => {
    try {
      const res = await api.get('/api/teachers/register/meta');
      const next = res.data.nextTeacherId || '';
      setSuggestedId(next);
      if (next && !idPrefilled.current) {
        idPrefilled.current = true;
        setForm((prev) => (prev.teacherId ? prev : { ...prev, teacherId: next }));
      }
    } catch {
      /* the admin can still type an ID manually */
    }
  }, []);

  useEffect(() => { fetchDepartments(); fetchAcademic(); fetchMeta(); }, [fetchDepartments, fetchAcademic, fetchMeta]);

  // Warn before closing/reloading with unsaved data
  useEffect(() => {
    if (!dirty || result) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty, result]);

  // ---------- Field helpers ----------
  const setField = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
  }, []);

  const handleChange = (e) => setField(e.target.name, e.target.value);
  const handlePhoto = (file) => { setPhoto(file); setErrors((prev) => ({ ...prev, avatar: '' })); };
  const markCompleted = (i) => setCompleted((prev) => (prev.includes(i) ? prev : [...prev, i]));

  const validate = (i) => validateTeacherStep(i, form, { photo, classes });

  const runStepValidation = (i) => {
    const e = validate(i);
    setErrors((prev) => ({ ...prev, ...e }));
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields to continue');
      return false;
    }
    return true;
  };

  // ---------- Server-side checks ----------
  const serverCheck = async (params) => {
    setChecking(true);
    try {
      const res = await api.get('/api/teachers/register/check', { params });
      return { ok: true, data: res.data };
    } catch (err) {
      const { field, message } = err.response?.data || {};
      const msg = message || 'Could not verify the details. Please try again.';
      if (field) {
        setErrors((prev) => ({ ...prev, [field]: msg }));
        if (TEACHER_FIELD_TO_STEP[field] !== undefined && TEACHER_FIELD_TO_STEP[field] !== step) setStep(TEACHER_FIELD_TO_STEP[field]);
      }
      toast.error(msg);
      return { ok: false };
    } finally {
      setChecking(false);
    }
  };

  const checkStep = async (i) => {
    if (i === 0) return (await serverCheck({ email: form.email.trim() })).ok;
    if (i === 2) return (await serverCheck({ teacherId: form.teacherId.trim(), departmentId: form.departmentId })).ok;
    if (i === 3 && (form.assignments.length > 0 || form.classTeacherClassId)) {
      const { ok, data } = await serverCheck({
        assignments: JSON.stringify(form.assignments),
        classTeacherClassId: form.classTeacherClassId || undefined,
      });
      if (!ok) return false;
      const hasPair = (data.conflicts || []).length > 0;
      const hasHomeroom = !!data.classTeacherConflict;
      if ((hasPair || hasHomeroom) && !((!hasPair || form.replaceExistingAssignments) && (!hasHomeroom || form.confirmClassTeacherOverride))) {
        setConflictInfo({ conflicts: data.conflicts || [], classTeacherConflict: data.classTeacherConflict });
        toast.warn('Some assignments replace an existing teacher. Please confirm to continue.');
        return false;
      }
      setConflictInfo(hasPair || hasHomeroom ? { conflicts: data.conflicts || [], classTeacherConflict: data.classTeacherConflict } : null);
    }
    return true;
  };

  const confirmReplace = () => {
    setField('replaceExistingAssignments', true);
    setField('confirmClassTeacherOverride', true);
  };

  // ---------- Navigation ----------
  const goNext = async () => {
    if (!runStepValidation(step)) return;
    if (!(await checkStep(step))) return;
    markCompleted(step);
    setStep((s) => Math.min(s + 1, LAST_STEP));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const goToStep = (target) => {
    if (target <= step) { setStep(target); return; }
    for (let i = step; i < target; i += 1) {
      const e = validate(i);
      if (Object.keys(e).length) {
        setErrors((prev) => ({ ...prev, ...e }));
        setStep(i);
        toast.error('Complete this step before moving on');
        return;
      }
      markCompleted(i);
    }
    setStep(target);
  };

  // ---------- Submission ----------
  const buildFormData = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (SKIP_KEYS.has(k)) return;
      fd.append(k, typeof v === 'string' ? v.trim() : String(v));
    });
    fd.append('designation', resolveDesignation(form));
    fd.append('assignments', JSON.stringify(form.assignments));
    fd.append('avatar', photo);
    return fd;
  };

  const uploadOne = async (teacherId, d) => {
    setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'uploading' } }));
    try {
      const fd = new FormData();
      fd.append('document', d.file);
      fd.append('docType', d.docType);
      fd.append('name', d.file.name);
      await api.post(`/api/teachers/${teacherId}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'done' } }));
    } catch (err) {
      setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'failed', message: err.response?.data?.message || 'Upload failed' } }));
    }
  };

  const retryDocument = (d) => uploadOne(result.teacher._id, d);

  const handleSubmit = async () => {
    if (submittingRef.current) return;

    for (let i = 0; i < LAST_STEP; i += 1) {
      const e = validate(i);
      if (Object.keys(e).length) {
        setErrors((prev) => ({ ...prev, ...e }));
        setStep(i);
        toast.error('Some required information is missing');
        return;
      }
    }

    submittingRef.current = true;
    setSubmitting(true);
    setProgress(0);
    try {
      const res = await api.post('/api/teachers/register', buildFormData(), {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => { if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total)); },
      });
      setResult(res.data);
      toast.success('Teacher account created successfully');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Documents go up one request at a time (serverless body-size limit)
      for (const d of documents) {
        // eslint-disable-next-line no-await-in-loop
        await uploadOne(res.data.teacher._id, d);
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'ASSIGNMENT_CONFLICT' || data?.code === 'CLASS_TEACHER_CONFLICT') {
        setConflictInfo({ conflicts: data.conflicts || [], classTeacherConflict: data.classTeacherConflict || null });
        setField('replaceExistingAssignments', false);
        setField('confirmClassTeacherOverride', false);
        setStep(3);
      }
      const serverErrors = data?.errors && !Array.isArray(data.errors) ? data.errors : null;
      if (serverErrors) {
        setErrors((prev) => ({ ...prev, ...serverErrors }));
        const firstField = Object.keys(serverErrors).find((f) => TEACHER_FIELD_TO_STEP[f] !== undefined);
        if (firstField !== undefined && !data?.code) setStep(TEACHER_FIELD_TO_STEP[firstField]);
      }
      toast.error(data?.message || 'Registration failed. No data was saved. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const resendInvite = async () => {
    setResending(true);
    try {
      await api.post(`/api/teachers/${result.teacher._id}/resend-invite`);
      setResult((prev) => ({ ...prev, emailSent: true }));
      toast.success('Invitation email sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send the invitation email');
    } finally {
      setResending(false);
    }
  };

  const resetWizard = () => {
    setForm(INITIAL_TEACHER_FORM());
    setPhoto(null);
    setDocuments([]);
    setErrors({});
    setCompleted([]);
    setStep(0);
    setResult(null);
    setDocStatus({});
    setConflictInfo(null);
    idPrefilled.current = false;
    fetchMeta();
    fetchAcademic();
  };

  const meta = TEACHER_STEPS[step];
  const isLast = step === LAST_STEP;

  // ---------- Success screen ----------
  if (result) {
    const t = result.teacher;
    const failedDocs = documents.filter((d) => docStatus[d.id]?.state === 'failed');
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <div className="card p-6 sm:p-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center">
            <FiCheckCircle className="text-3xl" />
          </div>
          <h1 className="mt-5 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">Teacher Registered Successfully</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t?.user?.name}’s teacher account has been created.</p>

          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827]/60 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between gap-4"><span className="text-slate-500">Teacher ID</span><span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{t?.teacherId}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500">Login email</span><span className="font-semibold text-slate-900 dark:text-slate-100 break-all text-right">{t?.user?.email}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500">Classes · Subjects</span><span className="font-semibold text-slate-900 dark:text-slate-100">{t?.classes?.length || 0} · {t?.subjects?.length || 0}</span></div>
          </div>

          <div className={`mt-4 rounded-xl border p-4 text-left text-sm flex items-start gap-3 ${result.emailSent
            ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
            : 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'}`}>
            {result.emailSent ? <FiMail className="mt-0.5 flex-shrink-0" /> : <FiAlertTriangle className="mt-0.5 flex-shrink-0" />}
            <div className="flex-1">
              {result.emailSent
                ? 'An invitation email was sent. The teacher sets their own password from the link in it (valid for 72 hours).'
                : 'The invitation email could not be sent. No password was created for sharing — resend the invitation when the mail service is available.'}
              {!result.emailSent && (
                <div className="mt-2">
                  <Button variant="warning" size="sm" icon={FiRefreshCw} onClick={resendInvite} loading={resending}>Resend invitation</Button>
                </div>
              )}
            </div>
          </div>

          {documents.length > 0 && (
            <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-left text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Professional documents</p>
              <ul className="space-y-1.5">
                {documents.map((d) => {
                  const s = docStatus[d.id]?.state || 'pending';
                  return (
                    <li key={d.id} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 min-w-0"><FiFileText className="flex-shrink-0 text-indigo-600 dark:text-indigo-400" /><span className="truncate">{d.file.name}</span></span>
                      <span className="flex items-center gap-2 flex-shrink-0 text-xs font-semibold">
                        {s === 'uploading' && <span className="inline-flex items-center gap-1 text-slate-500"><FiLoader className="animate-spin" /> Uploading…</span>}
                        {s === 'done' && <span className="text-emerald-600 dark:text-emerald-400">Uploaded</span>}
                        {s === 'pending' && <span className="text-slate-400">Waiting</span>}
                        {s === 'failed' && (
                          <>
                            <span className="text-rose-600 dark:text-rose-400" title={docStatus[d.id]?.message}>Failed</span>
                            <button type="button" onClick={() => retryDocument(d)} className="text-indigo-600 dark:text-indigo-400 underline">Retry</button>
                          </>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {failedDocs.length > 0 && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">The teacher account was created; only the failed documents need to be retried.</p>}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="primary" icon={FiUsers} onClick={() => navigate('/admin/teachers', { state: { viewTeacherId: t?._id } })}>View Teacher</Button>
            <Button variant="secondary" icon={FiUsers} onClick={() => navigate('/admin/teachers')}>Back to Teacher Directory</Button>
            <Button variant="ghost" icon={FiUserPlus} onClick={resetWizard}>Add Another Teacher</Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ---------- Wizard ----------
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Teacher"
        subtitle="Register a new faculty member, assign their classes and subjects, and create their portal account."
        breadcrumbs={[{ label: 'Teachers', to: '/admin/teachers' }, { label: 'Add Teacher' }]}
      />

      <TeacherRegistrationStepper currentStep={step} completedSteps={completed} onStepClick={goToStep} disabled={submitting || checking} />

      <div className="card p-5 sm:p-8">
        <StepHeader index={step} total={TEACHER_STEPS.length} icon={meta.icon} title={meta.title} description={meta.description} />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            {step === 0 && <TeacherPersonalStep form={form} errors={errors} onChange={handleChange} photo={photo} onPhotoChange={handlePhoto} />}
            {step === 1 && <TeacherProfessionalStep form={form} errors={errors} onChange={handleChange} documents={documents} onDocumentsChange={setDocuments} disabled={submitting} />}
            {step === 2 && (
              <TeacherEmploymentStep
                form={form} errors={errors} onChange={handleChange} setField={setField}
                departments={departments} departmentsLoading={departmentsLoading} departmentsError={departmentsError} onRetryDepartments={fetchDepartments}
                suggestedId={suggestedId} onSuggestId={() => setField('teacherId', suggestedId)}
              />
            )}
            {step === 3 && (
              <TeacherAcademicAssignmentStep
                form={form} errors={errors} setField={setField}
                classes={classes} subjects={subjects} loading={academicLoading} loadError={academicError} onRetry={fetchAcademic}
                conflictInfo={conflictInfo} onConfirmReplace={confirmReplace}
              />
            )}
            {step === 4 && (
              <TeacherReviewStep
                form={form} photo={photo} documents={documents} departments={departments}
                classes={classes} subjects={subjects} onEdit={goToStep} submitting={submitting}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {submitting && (
          <div className="mt-5" aria-live="polite">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{progress < 100 ? 'Uploading photo and details…' : 'Creating teacher account and assignments…'}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <Button variant="secondary" icon={FiArrowLeft} onClick={goBack} disabled={step === 0 || submitting} className="w-full sm:w-auto">
            Previous
          </Button>
          {isLast ? (
            <Button variant="success" size="lg" icon={FiCheckCircle} onClick={handleSubmit} loading={submitting} className="w-full sm:w-auto">
              Create Teacher Account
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

export default CreateTeacher;
