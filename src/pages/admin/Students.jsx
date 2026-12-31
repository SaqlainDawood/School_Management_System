import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiEdit2, FiTrash2, FiEye, FiUsers, FiLayers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/forms/Button';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import StudentEditModal from '../../components/students/StudentEditModal';
import { studentStatusVariant as mapStatusVariant } from '../../components/students/studentHelpers';
import useBulkSelection, { fetchAllIds, MAX_BULK_DELETE } from '../../components/common/useBulkSelection';
import { BulkBar, SelectBox } from '../../components/common/BulkSelection';
import api from '../../utils/api';
import { getStatusLabel } from '../../utils/helpers';
import { STUDENT_STATUS, GENDER_OPTIONS } from '../../utils/constants';

const Students = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ class: '', status: '', gender: '' });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [selectingAll, setSelectingAll] = useState(false);
  const { selected, setMany, clear } = useBulkSelection();
  const requestRef = useRef(0);
  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, [search, filters, pagination.page, pagination.limit]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search,
        ...filters,
      };
      const request = ++requestRef.current;
      const response = await api.get('/api/students', { params });
      if (request !== requestRef.current) return; // a newer search is already running
      setStudents(response.data.students || []);
      setPagination((prev) => ({
        ...prev,
        total: response.data.total || 0,
        totalPages: response.data.pagination?.totalPages || 1,
      }));
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await api.get('/api/classes');
      const validClasses = (response.data.classes || []).filter(
        (c) => c._id && c._id.length === 24
      );
      setClasses(validClasses);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPagination({ ...pagination, page: 1 });
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 });
  };

  const handlePageChange = (page) => {
    setPagination({ ...pagination, page });
  };

  const handleAddStudent = () => {
    navigate('/admin/student-enrollment');
  };

  const pageIds = students.map((s) => s._id);

  const selectAllMatching = async () => {
    setSelectingAll(true);
    try {
      const ids = await fetchAllIds('/api/students', 'students', { search, ...filters });
      if (ids.length > MAX_BULK_DELETE) toast.error(`Narrow the filters: at most ${MAX_BULK_DELETE} students can be deleted at once`);
      else setMany(ids, true);
    } catch {
      toast.error('Could not select all students');
    } finally {
      setSelectingAll(false);
    }
  };

  // After deleting, step back if the current page no longer exists
  const reloadAfterDelete = (removed) => {
    const lastPage = Math.max(1, Math.ceil((pagination.total - removed) / pagination.limit));
    if (pagination.page > lastPage) setPagination((prev) => ({ ...prev, page: lastPage }));
    else fetchStudents();
  };

  const handleBulkDelete = async () => {
    setBulkLoading(true);
    try {
      const { data } = await api.post('/api/students/bulk-delete', { ids: [...selected] });
      toast.success(data.message);
      setMany([...data.deletedIds, ...data.notFoundIds], false);
      setConfirmBulk(false);
      reloadAfterDelete(data.deletedCount);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete the selected students');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/api/students/${deleteTargetId}`);
      toast.success('Student deleted successfully');
      setMany([deleteTargetId], false);
      setDeleteTargetId(null);
      reloadAfterDelete(1);
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Failed to delete student');
    } finally {
      setDeleteLoading(false);
    }
  };

  const groupedStudents = useMemo(() => {
    const groups = new Map();
    students.forEach((student) => {
      const cls = student.class;
      const id = cls?._id ? String(cls._id) : 'unassigned';
      const name = cls?.name || 'Unassigned Class';
      if (!groups.has(id)) {
        groups.set(id, { id, name, items: [] });
      }
      groups.get(id).items.push(student);
    });
    return Array.from(groups.values()).sort((a, b) => {
      if (a.id === 'unassigned') return 1;
      if (b.id === 'unassigned') return -1;
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
  }, [students]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Directory"
        subtitle="Manage and monitor enrolled students across all institutional cohorts"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Students' },
        ]}
        actions={
          <Button variant="primary" icon={FiUserPlus} onClick={handleAddStudent}>
            Enroll Student
          </Button>
        }
      />

      <div className="card overflow-hidden">
        {/* Filters and Search Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search by student name, roll number, or email..."
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                name="class"
                value={filters.class}
                onChange={(e) => handleFilterChange('class', e.target.value)}
                aria-label="Filter by class"
                className="select-field text-xs py-2 w-44"
              >
                <option value="">All Classes (Grouped)</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                name="status"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="select-field text-xs py-2 w-36"
              >
                <option value="">All Statuses</option>
                {STUDENT_STATUS.map((s) => (
                  <option key={s} value={s}>
                    {getStatusLabel(s)}
                  </option>
                ))}
              </select>

              <select
                name="gender"
                value={filters.gender}
                onChange={(e) => handleFilterChange('gender', e.target.value)}
                className="select-field text-xs py-2 w-36"
              >
                <option value="">All Genders</option>
                {GENDER_OPTIONS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>

              {(filters.class || filters.status || filters.gender) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ class: '', status: '', gender: '' });
                    setPagination({ ...pagination, page: 1 });
                  }}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table Content */}
        {loading && students.length === 0 ? (
          <div className="p-12 flex justify-center">
            <Loader />
          </div>
        ) : students.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={FiUsers}
              title="No students located"
              description="No student records match your query or have been enrolled yet."
              actionLabel="Add First Student"
              onAction={handleAddStudent}
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            <BulkBar
              noun="student" selected={selected} pageIds={pageIds} total={pagination.total}
              onTogglePage={(on) => setMany(pageIds, on)} onSelectAll={selectAllMatching} selectingAll={selectingAll}
              onClear={clear} onDelete={() => setConfirmBulk(true)}
            />
            {groupedStudents.map((group) => (
              <div key={group.id}>
                {!filters.class && (
                  <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FiLayers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                        {group.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/50">
                        {group.items.length} {group.items.length === 1 ? 'student' : 'students'}
                      </span>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        <th className="pl-5 py-3 w-10">
                          <SelectBox
                            label={`Select all ${group.name} students on this page`}
                            checked={group.items.every((s) => selected.has(s._id))}
                            indeterminate={group.items.some((s) => selected.has(s._id))}
                            onChange={(on) => setMany(group.items.map((s) => s._id), on)}
                          />
                        </th>
                        <th className="px-5 py-3">Student Name</th>
                        <th className="px-4 py-3">ID / Roll No.</th>
                        <th className="px-4 py-3">Class & Section</th>
                        <th className="px-4 py-3">Guardian</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                      {group.items.map((student) => {
                        const initial = student.user?.name?.charAt(0) || 'S';
                        return (
                          <tr
                            key={student._id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="pl-5 py-3.5 w-10">
                              <SelectBox
                                label={`Select ${student.user?.name || 'student'}`}
                                checked={selected.has(student._id)}
                                onChange={(on) => setMany([student._id], on)}
                              />
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                {student.user?.avatar?.startsWith('http') ? (
                                  <img
                                    src={student.user.avatar}
                                    alt={student.user?.name || 'Student'}
                                    loading="lazy"
                                    className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50 flex items-center justify-center font-bold text-xs shadow-sm">
                                    {initial}
                                  </div>
                                )}
                                <div>
                                  <p className="font-semibold text-slate-900 dark:text-white">
                                    {student.user?.name}
                                  </p>
                                  <p className="text-[11px] text-slate-400">
                                    {student.user?.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                              <div className="font-mono">{student.studentId || '—'}</div>
                              <div className="text-[11px] text-slate-400">Roll: {student.rollNumber || '—'}</div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                              <span className="font-medium">{student.class?.name || 'Unassigned'}</span>
                              {student.section && (
                                <span className="text-[11px] text-slate-400 block">Sec {student.section}</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                              <div>{student.fatherName || '—'}</div>
                              <div className="text-[11px] text-slate-400">{student.fatherPhone || ''}</div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <StatusBadge
                                status={student.status}
                                variant={mapStatusVariant(student.status)}
                                dot
                              >
                                {getStatusLabel(student.status)}
                              </StatusBadge>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => navigate(`/admin/students/${student._id}`)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                                  title="View Student Details"
                                >
                                  <FiEye className="text-sm" />
                                </button>
                                <button
                                  onClick={() => setEditingStudent(student)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
                                  title="Edit Student"
                                >
                                  <FiEdit2 className="text-sm" />
                                </button>
                                <button
                                  onClick={() => setDeleteTargetId(student._id)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                                  title="Delete Student"
                                >
                                  <FiTrash2 className="text-sm" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={pagination.limit}
            totalItems={pagination.total}
            onItemsPerPageChange={(limit) => {
              setPagination({ ...pagination, limit, page: 1 });
            }}
          />
        </div>
      </div>

      <StudentEditModal student={editingStudent} classes={classes} onClose={() => setEditingStudent(null)} onSaved={fetchStudents} />

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Student Record"
        message="Are you sure you wish to delete this student record? This action will remove academic history and cannot be undone."
        confirmText="Delete Record"
        confirmVariant="danger"
        loading={deleteLoading}
      />
      <ConfirmDialog
        isOpen={confirmBulk}
        onClose={() => !bulkLoading && setConfirmBulk(false)}
        onConfirm={handleBulkDelete}
        title="Delete Selected Students"
        message={`Are you sure you want to delete ${selected.size} selected student${selected.size === 1 ? '' : 's'}? This action cannot be undone.`}
        confirmText={bulkLoading ? `Deleting ${selected.size}…` : `Delete ${selected.size}`}
        loading={bulkLoading}
      />
    </div>
  );
};

export default Students;
