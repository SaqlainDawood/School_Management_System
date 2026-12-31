import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiArrowLeft, FiArrowRight, FiCheckCircle, FiUsers, FiAlertTriangle, FiFileText, FiLoader, FiEye,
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
  QUALIFICATION_OPTIONS, DESIGNATION_OPTIONS,
} from '../../components/teachers/registration/teacherRegistrationConfig';
import api from '../../utils/api';

const LAST_STEP = TEACHER_STEPS.length - 1;
const SKIP_KEYS = new Set(['classIds', 'assignments', 'designation', 'designationOther']);
const ALL_STEPS_DONE = [0, 1, 2, 3];

/** Turn the server's prefill block into the wizard's form shape. */
const toFormState = (pf) => {
  const form = { ...INITIAL_TEACHER_FORM(), ...pf };
  delete form.assignments;

  const qualificationValues = QUALIFICATION_OPTIONS.map((o) => o.value);
  if (form.qualificationLevel && !qualificationValues.includes(form.qualificationLevel)) {
    form.degreeName = [form.qualificationLevel, form.degreeName].filter(Boolean).join(' - ');
    form.qualificationLevel = 'Other';
  }

  const designationValues = DESIGNATION_OPTIONS.map((o) => o.value);
  form.designationOther = '';
  if (form.designation && !designationValues.includes(form.designation)) {
    form.designationOther = form.designation;
    form.designation = 'Other';
  }

  const assignments = (pf.assignments || []).map((a) => ({ classId: a.classId, subjectId: a.subjectId }));
  const classIds = [...new Set([...assignments.map((a) => a.classId), ...(pf.classTeacherClassId ? [pf.classTeacherClassId] : [])])];
  return { ...form, assignments, classIds, confirmClassTeacherOverride: false, replaceExistingAssignments: false };
};

const EditTeacher = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [profile, setProfile] = useState(null);
  const [initialJson, setInitialJson] = useState('');

  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(ALL_STEPS_DONE);
  const [form, setForm] = useState(INITIAL_TEACHER_FORM);
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [removedDocIds, setRemovedDocIds] = useState([]);
  const [errors, setErrors] = useState({});

  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState('');
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [academicLoading, setAcademicLoading] = useState(true);
  const [academicError, setAcademicError] = useState('');

  const [conflictInfo, setConflictInfo] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [docStatus, setDocStatus] = useState({});
  const submittingRef = useRef(false);

  const existingPhotoUrl = removePhoto ? '' : profile?.avatar || '';
  const existingDocuments = useMemo(
    () => (profile?.documents || []).filter((d) => !removedDocIds.includes(d._id)),
    [profile, removedDocIds]
  );

  const dirty = useMemo(
    () => !!photo || removePhoto || documents.length > 0 || removedDocIds.length > 0 || (initialJson && JSON.stringify(form) !== initialJson),
    [form, photo, removePhoto, documents, removedDocIds, initialJson]
  );

  // ---------- Loading ----------
  const fetchTeacher = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.get(`/api/teachers/${id}/profile`, { params: { prefill: true } });
      if (!res.data.prefill) throw new Error('You are not allowed to edit this teacher');
      const next = toFormState(res.data.prefill);
      setProfile(res.data.teacher);
      setForm(next);
      setInitialJson(JSON.stringify(next));
    } catch (err) {
      setLoadError(err.response?.data?.message || err.message || 'Failed to load teacher');
    } finally {
      setLoading(false);
    }
  }, [id]);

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

  useEffect(() => { fetchTeacher(); fetchDepartments(); fetchAcademic(); }, [fetchTeacher, fetchDepartments, fetchAcademic]);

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
  const handlePhoto = (file) => { setPhoto(file); if (file) setRemovePhoto(false); setErrors((prev) => ({ ...prev, avatar: '' })); };

  // The photo is optional when editing (the teacher already has one)
  const validate = (i) => {
    const e = validateTeacherStep(i, form, { photo: null, classes });
    delete e.avatar;
    return e;
  };

  const runStepValidation = (i) => {
    const e = validate(i);
    setErrors((prev) => ({ ...prev, ...e }));
    if (Object.keys(e).length) { toast.error('Please fix the highlighted fields to continue'); return false; }
    return true;
  };

  // ---------- Server checks (this teacher's own data is never a conflict) ----------
  const serverCheck = async (params) => {
    setChecking(true);
    try {
      const res = await api.get('/api/teachers/register/check', { params: { ...params, excludeTeacherId: id } });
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
    if (photo) fd.append('avatar', photo);
    else if (removePhoto) fd.append('removeAvatar', 'true');
    return fd;
  };

  const uploadOne = async (d) => {
    setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'uploading' } }));
    try {
      const fd = new FormData();
      fd.append('document', d.file);
      fd.append('docType', d.docType);
      fd.append('name', d.file.name);
      await api.post(`/api/teachers/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'done' } }));
      return true;
    } catch (err) {
      setDocStatus((prev) => ({ ...prev, [d.id]: { state: 'failed', message: err.response?.data?.message || 'Upload failed' } }));
      return false;
    }
  };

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
      const res = await api.put(`/api/teachers/${id}/full`, buildFormData(), {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => { if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total)); },
      });

      // The teacher record is saved. Now apply document changes.
      let docProblems = 0;
      for (const docId of removedDocIds) {
        try {
          // eslint-disable-next-line no-await-in-loop
          await api.delete(`/api/teachers/${id}/documents/${docId}`);
        } catch {
          docProblems += 1;
        }
      }
      for (const d of documents) {
        // eslint-disable-next-line no-await-in-loop
        if (!(await uploadOne(d))) docProblems += 1;
      }

      setResult({ ...res.data, docProblems });
      toast.success('Teacher updated successfully');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      toast.error(data?.message || 'Update failed. Nothing was changed. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const meta = TEACHER_STEPS[step];
  const isLast = step === LAST_STEP;
  const reviewDescription = 'Review the changes to the teacher profile before saving.';

  // ---------- Loading / error ----------
  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading teacher">
        <div className="h-8 w-64 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="card p-6 h-28 animate-pulse" />
        <div className="card p-8 h-96 animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="card p-8 text-center max-w-xl mx-auto">
        <FiAlertTriangle className="mx-auto text-3xl text-rose-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Could not open the teacher for editing</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{loadError}</p>
        <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
          <Button variant="primary" onClick={fetchTeacher}>Try again</Button>
          <Button variant="secondary" icon={FiUsers} onClick={() => navigate('/admin/teachers')}>Back to Teacher Directory</Button>
        </div>
      </div>
    );
  }

  // ---------- Success ----------
  if (result) {
    const failedDocs = documents.filter((d) => docStatus[d.id]?.state === 'failed');
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
        <div className="card p-6 sm:p-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center"><FiCheckCircle className="text-3xl" /></div>
          <h1 className="mt-5 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">Teacher Updated Successfully</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{form.name}’s profile has been saved. Their login and password were not changed.</p>

          {result.assignmentSummary && (
            <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827]/60 p-4 text-left text-sm space-y-2">
              <div className="flex justify-between"><span className="text-slate-500">Assignments added</span><span className="font-semibold text-slate-900 dark:text-slate-100">{result.assignmentSummary.added}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Assignments removed</span><span className="font-semibold text-slate-900 dark:text-slate-100">{result.assignmentSummary.removed}</span></div>
              {result.assignmentSummary.replacedTeachers > 0 && (
                <div className="flex justify-between"><span className="text-slate-500">Other teachers replaced</span><span className="font-semibold text-slate-900 dark:text-slate-100">{result.assignmentSummary.replacedTeachers}</span></div>
              )}
            </div>
          )}

          {result.docProblems > 0 && (
            <div className="mt-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-4 text-left text-sm text-amber-800 dark:text-amber-300">
              <p className="flex items-center gap-2 font-semibold"><FiAlertTriangle /> {result.docProblems} document change{result.docProblems === 1 ? '' : 's'} did not complete</p>
              <p className="mt-1">The teacher’s details were saved. Open the profile and edit again to retry the documents.</p>
              {failedDocs.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {failedDocs.map((d) => (
                    <li key={d.id} className="flex items-center gap-2"><FiFileText /> {d.file.name} {docStatus[d.id]?.state === 'uploading' && <FiLoader className="animate-spin" />}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="primary" icon={FiEye} onClick={() => navigate(`/admin/teachers/${id}`)}>View Profile</Button>
            <Button variant="secondary" icon={FiUsers} onClick={() => navigate('/admin/teachers')}>Back to Teacher Directory</Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ---------- Wizard ----------
  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Teacher"
        subtitle={`Update ${profile?.name || 'teacher'}’s profile, employment details and academic assignments.`}
        breadcrumbs={[{ label: 'Teachers', to: '/admin/teachers' }, { label: profile?.name || 'Teacher', to: `/admin/teachers/${id}` }, { label: 'Edit' }]}
      />

      <TeacherRegistrationStepper currentStep={step} completedSteps={completed} onStepClick={goToStep} disabled={submitting || checking} />

      <div className="card p-5 sm:p-8">
        <StepHeader
          index={step} total={TEACHER_STEPS.length} icon={meta.icon}
          title={isLast ? 'Review & Update' : meta.title}
          description={isLast ? reviewDescription : meta.description}
        />

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
            {step === 0 && (
              <TeacherPersonalStep
                form={form} errors={errors} onChange={handleChange} photo={photo} onPhotoChange={handlePhoto}
                existingPhotoUrl={existingPhotoUrl} onRemoveExistingPhoto={() => setRemovePhoto(true)} isEdit
              />
            )}
            {step === 1 && (
              <TeacherProfessionalStep
                form={form} errors={errors} onChange={handleChange} documents={documents} onDocumentsChange={setDocuments} disabled={submitting}
                existingDocuments={existingDocuments}
                onRemoveExistingDocument={(d) => setRemovedDocIds((prev) => [...prev, d._id])}
                isEdit
              />
            )}
            {step === 2 && (
              <TeacherEmploymentStep
                form={form} errors={errors} onChange={handleChange} setField={setField}
                departments={departments} departmentsLoading={departmentsLoading} departmentsError={departmentsError} onRetryDepartments={fetchDepartments}
                suggestedId="" onSuggestId={() => {}}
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
                existingPhotoUrl={existingPhotoUrl} existingDocuments={existingDocuments}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {removedDocIds.length > 0 && (
          <p className="mt-4 text-xs text-amber-700 dark:text-amber-400">
            {removedDocIds.length} existing document{removedDocIds.length === 1 ? '' : 's'} will be removed when you save.
          </p>
        )}

        {submitting && (
          <div className="mt-5" aria-live="polite">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{progress < 100 ? 'Uploading changes…' : 'Saving teacher and assignments…'}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <Button variant="secondary" icon={FiArrowLeft} onClick={goBack} disabled={step === 0 || submitting} className="w-full sm:w-auto">Previous</Button>
            <Button variant="ghost" onClick={() => navigate(`/admin/teachers/${id}`)} disabled={submitting} className="w-full sm:w-auto">Cancel</Button>
          </div>
          {isLast ? (
            <Button variant="success" size="lg" icon={FiCheckCircle} onClick={handleSubmit} loading={submitting} className="w-full sm:w-auto">Save Teacher Changes</Button>
          ) : (
            <Button variant="primary" icon={FiArrowRight} iconPosition="right" onClick={goNext} loading={checking} className="w-full sm:w-auto">Continue</Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditTeacher;
