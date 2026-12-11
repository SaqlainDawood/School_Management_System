import React, { useState, useEffect, useCallback } from 'react';
import {
  FiFileText,
  FiInfo,
  FiEye,
  FiSend,
  FiLock,
  FiRefreshCw,
} from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import api from '../../utils/api';

const AdminExamPapers = () => {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    classId: '',
    subjectId: '',
    examType: '',
    status: '',
  });

  const loadMetadata = useCallback(async () => {
    setLoading(true);
    try {
      const [classesRes, subjectsRes] = await Promise.allSettled([
        api.get('/api/classes'),
        api.get('/api/subjects'),
      ]);
      if (classesRes.status === 'fulfilled') {
        setClasses(classesRes.value.data?.classes || []);
      }
      if (subjectsRes.status === 'fulfilled') {
        setSubjects(subjectsRes.value.data?.subjects || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Papers Review & Publish"
        subtitle="Inspect faculty-submitted question papers, verify confidentiality, and authorize official publication"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Exams', to: '/admin/exams' },
          { label: 'Exam Papers' },
        ]}
        actions={
          <Button variant="secondary" size="sm" icon={FiRefreshCw} onClick={loadMetadata}>
            Refresh
          </Button>
        }
      />

      {/* Honest Backend Contract Status Banner */}
      <div
        role="status"
        className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100">
          <FiInfo className="text-indigo-600 dark:text-indigo-400 text-lg mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Admin Review &amp; Publish APIs Pending Backend Support</p>
            <p className="mt-0.5 text-xs text-indigo-800 dark:text-indigo-300">
              No exam-paper listing (<code className="font-mono">GET /api/exam-papers</code>), protected download stream, or publish (<code className="font-mono">PUT /api/exam-papers/:id/publish</code>) endpoints exist on the backend yet. Preview and Publish actions remain unavailable until deployed so confidential examination materials are never exposed or simulated.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 shrink-0 self-start">
          <FiLock className="text-xs" /> Role-Protected Queue
        </span>
      </div>

      {/* Filters & Review Table Container */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-wrap items-center gap-3">
          <select
            value={filters.classId}
            onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
            aria-label="Filter by class"
            className="select-field text-xs py-2 w-44"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filters.subjectId}
            onChange={(e) => setFilters((prev) => ({ ...prev, subjectId: e.target.value }))}
            aria-label="Filter by subject"
            className="select-field text-xs py-2 w-44"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filters.examType}
            onChange={(e) => setFilters((prev) => ({ ...prev, examType: e.target.value }))}
            aria-label="Filter by exam term"
            className="select-field text-xs py-2 w-40"
          >
            <option value="">All Exam Terms</option>
            <option value="first_term">First Term</option>
            <option value="second_term">Second Term</option>
            <option value="annual">Annual Exam</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            aria-label="Filter by review status"
            className="select-field text-xs py-2 w-40"
          >
            <option value="">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="published">Published</option>
          </select>
        </div>

        {/* Table Header Schema */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Teacher</th>
                <th className="px-4 py-3">Class &amp; Section</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Exam Type</th>
                <th className="px-4 py-3">File Name</th>
                <th className="px-4 py-3">Submitted Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
          </table>
        </div>

        <div className="p-8">
          <EmptyState
            icon={FiFileText}
            title="No Submitted Exam Papers Available"
            description="Teacher submissions will appear in this review table with authenticated attachment preview and Publish controls once the backend exam-paper endpoints are implemented."
          />
          <div className="mt-4 flex justify-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <FiEye /> Authenticated Preview (Pending)
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <FiSend /> Admin Publish Action (Unavailable)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminExamPapers;
