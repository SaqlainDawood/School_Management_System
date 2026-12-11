import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  FiFileText,
  FiUploadCloud,
  FiTrash2,
  FiRefreshCw,
  FiAlertCircle,
  FiInfo,
  FiImage,
  FiEye,
  FiCheckCircle,
  FiSend,
  FiLock,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import Input from '../../components/forms/Input';
import Select from '../../components/forms/Select';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/modals/Modal';
import api from '../../utils/api';
import { formatFileSize } from '../../utils/helpers';

const EXAM_TERM_OPTIONS = [
  { value: 'first_term', label: 'First Term' },
  { value: 'second_term', label: 'Second Term' },
  { value: 'annual', label: 'Annual Exam' },
];

const ACCEPTED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const ACCEPTED_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
];

const extractSubjectItem = (entry) => {
  if (!entry) return null;
  const sub = entry.subject && typeof entry.subject === 'object' ? entry.subject : entry;
  const id = sub?._id || (typeof entry.subject === 'string' ? entry.subject : null) || (typeof entry === 'string' ? entry : null);
  if (!id) return null;
  return {
    _id: String(id),
    name: sub?.name || entry.subjectName || 'Assigned Subject',
    code: sub?.code || '',
  };
};

const isSupportedPaperFile = (file) => {
  if (!file || typeof file.name !== 'string') return false;
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const mime = String(file.type || '').toLowerCase();
  const hasValidMime = !mime || ACCEPTED_MIMES.includes(mime);
  return hasValidExt && hasValidMime;
};

const TeacherExamPapers = () => {
  const [classes, setClasses] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    classId: '',
    sectionId: '',
    subjectId: '',
    examType: '',
    title: '',
  });
  const [paperFile, setPaperFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [dragActive, setDragActive] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submitNotice, setSubmitNotice] = useState('');
  const fileInputRef = useRef(null);

  const loadAuthorizedData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [classesRes, examsRes] = await Promise.allSettled([
        api.get('/api/teachers/classes'),
        api.get('/api/exams'),
      ]);

      if (classesRes.status === 'fulfilled') {
        setClasses(classesRes.value.data?.classes || []);
      } else {
        setClasses([]);
        setLoadError(
          classesRes.reason?.response?.data?.message ||
            'Unable to load your assigned teaching classes.'
        );
      }

      if (examsRes.status === 'fulfilled') {
        setExams(examsRes.value.data?.exams || []);
      }
    } catch (err) {
      setLoadError(err?.response?.data?.message || 'Unable to load teaching assignments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthorizedData();
  }, [loadAuthorizedData]);

  const selectedClass = useMemo(
    () => classes.find((c) => String(c._id) === String(form.classId)) || null,
    [classes, form.classId]
  );

  const availableSections = useMemo(
    () => (Array.isArray(selectedClass?.sections) ? selectedClass.sections : []),
    [selectedClass]
  );

  // Strictly restrict subjects to the teacher's subjects in the selected class
  const assignedSubjectsForClass = useMemo(() => {
    if (!selectedClass) return [];
    const seen = new Set();
    const list = [];
    (selectedClass.subjects || []).forEach((entry) => {
      const parsed = extractSubjectItem(entry);
      if (parsed && !seen.has(parsed._id)) {
        seen.add(parsed._id);
        list.push(parsed);
      }
    });
    return list;
  }, [selectedClass]);

  const previewUrl = useMemo(
    () => (paperFile ? URL.createObjectURL(paperFile) : ''),
    [paperFile]
  );

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setSubmitNotice('');
    if (name === 'classId') {
      setForm((prev) => ({
        ...prev,
        classId: value,
        sectionId: '',
        subjectId: '',
      }));
      setErrors((prev) => ({ ...prev, classId: '', sectionId: '', subjectId: '' }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSelectedFile = (file) => {
    if (!file) return;
    setSubmitNotice('');
    if (!isSupportedPaperFile(file)) {
      const msg =
        'Unsupported file format. Please select a PDF (.pdf), Word (.doc, .docx), or Image (.jpg, .jpeg, .png) question paper.';
      setErrors((prev) => ({ ...prev, file: msg }));
      toast.error(msg);
      return;
    }
    setPaperFile(file);
    setErrors((prev) => ({ ...prev, file: '' }));
  };

  const clearSelectedFile = () => {
    setPaperFile(null);
    setSubmitNotice('');
    setErrors((prev) => ({ ...prev, file: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validateForm = () => {
    const next = {};
    if (!form.classId) next.classId = 'Please select one of your assigned classes';
    if (availableSections.length > 0 && !form.sectionId) {
      next.sectionId = 'Please select a section';
    }
    if (!form.subjectId) next.subjectId = 'Please select an assigned subject';
    if (!form.examType) next.examType = 'Please select an exam term';
    if (!form.title.trim()) next.title = 'Please enter an exam paper title';
    if (!paperFile) next.file = 'Please attach a question paper file (.pdf, .doc, .docx, .jpg, .png)';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleValidateAndPreviewSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    const msg =
      'Backend API required: Upload & submission endpoint (POST /api/exam-papers) is not yet available on the server, so this paper was NOT uploaded or stored. Your form inputs and selected file remain intact.';
    setSubmitNotice(msg);
    toast.info('Exam paper submission requires backend /api/exam-papers endpoint');
  };

  const isImageFile = paperFile?.type?.startsWith('image/');
  const isPdfFile =
    paperFile?.type === 'application/pdf' || paperFile?.name?.toLowerCase().endsWith('.pdf');

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Papers"
        subtitle="Prepare and submit subject question papers for School Admin review and authorized release"
        breadcrumbs={[
          { label: 'Teacher', to: '/teacher/dashboard' },
          { label: 'Exam Papers' },
        ]}
      />

      {/* Honest Backend Contract Status Banner */}
      <div
        role="status"
        className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex items-start gap-3"
      >
        <FiInfo className="text-indigo-600 dark:text-indigo-400 text-lg mt-0.5 shrink-0" />
        <div className="text-xs sm:text-sm text-indigo-950 dark:text-indigo-100">
          <p className="font-semibold">Backend Upload Contract Pending Integration</p>
          <p className="mt-0.5 text-indigo-800 dark:text-indigo-300 text-xs">
            Your assigned classes and subjects load live from <code className="font-mono">/api/teachers/classes</code>. Dedicated question-paper upload (<code className="font-mono">POST /api/exam-papers</code>) and listing (<code className="font-mono">GET /api/exam-papers</code>) endpoints are not yet deployed on the backend, so submission is disabled and no local/mock papers are persisted.
          </p>
        </div>
      </div>

      {loadError && (
        <div className="card p-5 border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="text-amber-600 dark:text-amber-400 text-xl shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Could not load assigned classes
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{loadError}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" icon={FiRefreshCw} onClick={loadAuthorizedData}>
            Retry
          </Button>
        </div>
      )}

      {/* Teacher Exam Paper Submission Form */}
      <form
        onSubmit={handleValidateAndPreviewSubmit}
        className="card p-5 sm:p-7 space-y-6"
        noValidate
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Submit Question Paper for Admin Review
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Papers submitted here remain confidential to Faculty &amp; Administration until explicitly published.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 self-start">
            <FiLock className="text-indigo-500 text-xs" /> Private Until Published
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5">
          <Select
            label="Assigned Class"
            name="classId"
            value={form.classId}
            onChange={handleFieldChange}
            error={errors.classId}
            required
            placeholder={
              classes.length === 0 ? 'No assigned classes available' : 'Select assigned class'
            }
            disabled={classes.length === 0}
            options={classes.map((c) => ({
              value: c._id,
              label: `${c.name}${c.code ? ` (${c.code})` : ''}`,
            }))}
          />

          {availableSections.length > 0 && (
            <Select
              label="Section"
              name="sectionId"
              value={form.sectionId}
              onChange={handleFieldChange}
              error={errors.sectionId}
              required
              placeholder="Select section"
              options={availableSections.map((s) => ({
                value: s._id || s.name || s,
                label: s.name || s,
              }))}
            />
          )}

          <Select
            label="Assigned Subject"
            name="subjectId"
            value={form.subjectId}
            onChange={handleFieldChange}
            error={errors.subjectId}
            required
            disabled={!form.classId || assignedSubjectsForClass.length === 0}
            placeholder={
              !form.classId
                ? 'Select a class first.'
                : assignedSubjectsForClass.length === 0
                ? 'No subjects assigned to you for this class.'
                : 'Select subject'
            }
            options={assignedSubjectsForClass.map((s) => ({
              value: s._id,
              label: `${s.name}${s.code ? ` (${s.code})` : ''}`,
            }))}
          />

          <Select
            label="Exam Term / Type"
            name="examType"
            value={form.examType}
            onChange={handleFieldChange}
            error={errors.examType}
            required
            placeholder="Select exam term"
            options={EXAM_TERM_OPTIONS}
            helperText={
              exams.length > 0
                ? `${exams.length} scheduled exam record(s) found in registry; term codes await backend paper enum.`
                : 'Select the school examination term for this paper.'
            }
          />

          <div className="md:col-span-2">
            <Input
              label="Exam Paper Title"
              name="title"
              value={form.title}
              onChange={handleFieldChange}
              error={errors.title}
              required
              placeholder="e.g. Class 10 Mathematics — First Term Question Paper"
              icon={FiFileText}
            />
          </div>
        </div>

        {/* Question Paper File Upload Zone */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Question Paper File <span className="text-rose-500 ml-1">*</span>
          </label>

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleSelectedFile(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragActive
                ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/30'
                : errors.file
                ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#111827]/60 hover:border-indigo-400'
            }`}
          >
            <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl">
              <FiUploadCloud />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {paperFile ? 'Replace Question Paper File' : 'Drop question paper here or browse'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Supported formats: PDF (.pdf), Word (.doc, .docx), Images (.jpg, .jpeg, .png). Maximum upload size to be enforced by backend policy.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={FiUploadCloud}
                onClick={() => fileInputRef.current?.click()}
              >
                {paperFile ? 'Replace File' : 'Browse Files'}
              </Button>
              {paperFile && (
                <>
                  {(isImageFile || isPdfFile) && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      icon={FiEye}
                      onClick={() => setPreviewOpen(true)}
                    >
                      Preview File
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={FiTrash2}
                    onClick={clearSelectedFile}
                  >
                    Remove
                  </Button>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept={ACCEPTED_EXTENSIONS.join(',')}
              onChange={(e) => {
                handleSelectedFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>

          {paperFile && (
            <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 text-lg">
                  {isImageFile ? <FiImage /> : <FiFileText />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {paperFile.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatFileSize(paperFile.size)} · {paperFile.type || 'Document file'} · Ready as File object
                  </p>
                </div>
              </div>
              <FiCheckCircle className="text-emerald-500 text-lg shrink-0" aria-label="Selected" />
            </div>
          )}

          {errors.file && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.file}
            </p>
          )}
        </div>

        {submitNotice && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5"
          >
            <FiAlertCircle className="text-amber-600 dark:text-amber-400 text-base mt-0.5 shrink-0" />
            <span>{submitNotice}</span>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Workflow: Select Assigned Class &amp; Subject → Choose Term → Attach Question Paper → Submit for Admin Review
          </p>
          <Button
            type="submit"
            variant="primary"
            icon={FiSend}
            title="Live upload requires backend POST /api/exam-papers"
          >
            Submit for Admin Review
          </Button>
        </div>
      </form>

      {/* Submitted Exam Papers Directory (Honest Empty State — zero fake records) */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Submitted Exam Papers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Submitted files, review feedback, and publication status
            </p>
          </div>
        </div>
        <div className="p-8">
          <EmptyState
            icon={FiFileText}
            title="No Submitted Exam Papers"
            description="Your submitted question papers will appear here once the backend exam-paper storage and submission endpoints are deployed."
          />
        </div>
      </div>

      {/* Local File Preview Modal */}
      <Modal
        isOpen={previewOpen && Boolean(paperFile)}
        onClose={() => setPreviewOpen(false)}
        title={paperFile ? `Preview: ${paperFile.name}` : 'Paper Preview'}
        size="lg"
      >
        {paperFile && (
          <div className="space-y-4">
            {isImageFile ? (
              <img
                src={previewUrl}
                alt={paperFile.name}
                className="max-h-[70vh] mx-auto rounded-xl border border-slate-200 dark:border-slate-800 object-contain"
              />
            ) : isPdfFile ? (
              <iframe
                src={previewUrl}
                title={paperFile.name}
                className="w-full h-[65vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
              />
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Inline browser preview is not supported for Word files; verify the attachment in Microsoft Word or LibreOffice before submission.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherExamPapers;
