import React, { useState, useEffect, useCallback } from 'react';
import { FiUsers } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import SemesterAttendance from '../../components/attendance/SemesterAttendance';
import api from '../../utils/api';

const ParentAttendance = () => {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/parents/dashboard');
      const kids = res.data?.dashboard?.parent?.children || [];
      setChildren(kids);
      if (kids[0]) setSelectedChild((prev) => prev || kids[0]._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your children');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const child = children.find((c) => c._id === selectedChild);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Child Attendance"
        subtitle="Semester-wise attendance for each course of your linked children"
        breadcrumbs={[{ label: 'Dashboard', path: '/parent/dashboard' }, { label: 'Attendance' }]}
      />

      {loading ? (
        <div className="card h-24 animate-pulse" aria-busy="true" />
      ) : error ? (
        <ErrorState title="Unable to load" message={error} onRetry={load} />
      ) : children.length === 0 ? (
        <EmptyState icon={FiUsers} title="No linked children" description="No student is linked to your account yet. Please contact the school administration." />
      ) : (
        <>
          {children.length > 1 && (
            <div className="card p-4 max-w-sm">
              <label htmlFor="child" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">Student</label>
              <select
                id="child" value={selectedChild} onChange={(e) => setSelectedChild(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100"
              >
                {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name || c.studentId}</option>)}
              </select>
            </div>
          )}
          {child && <SemesterAttendance key={child._id} studentId={child._id} />}
        </>
      )}
    </div>
  );
};

export default ParentAttendance;
