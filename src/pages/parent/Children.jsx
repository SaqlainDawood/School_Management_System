import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUser,
  FiBook,
  FiClock,
  FiAward,
  FiDollarSign,
  FiUsers,
  FiHash,
  FiCalendar,
  FiEye,
} from 'react-icons/fi';
import SectionCard from '../../components/common/SectionCard';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { card, Hero } from '../../components/parent/ParentUI';
import Button from '../../components/forms/Button';
import api from '../../utils/api';
import { formatDate, formatAddress } from '../../utils/helpers';

const Section = ({ title, rows }) => {
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return (
    <section className={card}>
      <h2 className="font-bold text-slate-900 dark:text-white mb-4">{title}</h2>
      <dl className="grid sm:grid-cols-2 gap-4">
        {shown.map(([k, v]) => (
          <div key={k}><dt className="text-xs uppercase tracking-wide text-slate-500">{k}</dt><dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100 break-words">{v}</dd></div>
        ))}
      </dl>
    </section>
  );
};

const Profile = ({ child: c, onBack }) => (
  <div className="space-y-5">
    <Button variant="secondary" onClick={onBack}>Back to children</Button>
    <header className={`${card} flex flex-wrap items-center gap-5`}>
      {c.user?.avatar ? <img src={c.user.avatar} alt="" className="w-24 h-24 rounded-3xl object-cover" /> : <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-600 to-indigo-700 text-white text-3xl font-bold grid place-items-center">{c.user?.name?.charAt(0) || 'S'}</div>}
      <div className="flex-1 min-w-[12rem]">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{c.user?.name}</h1>
        <p className="text-slate-500">{[c.class?.name, c.section && `Section ${c.section}`, c.studentId].filter(Boolean).join(' · ')}</p>
      </div>
      <StatusBadge status={c.status || 'active'} />
    </header>
    <Section title="Personal information" rows={[['Full name', c.user?.name], ['Date of birth', c.dateOfBirth && formatDate(c.dateOfBirth)], ['Gender', c.gender], ['Blood group', c.bloodGroup], ['Phone', c.phone], ['Address', formatAddress(c.address?.current || c.address || c.user?.address)]]} />
    <Section title="Parents and emergency contact" rows={[["Father's name", c.fatherName], ["Father's contact", c.fatherPhone], ["Mother's name", c.motherName], ["Mother's contact", c.motherPhone], ['Emergency contact', c.emergencyContact?.name], ['Relationship', c.emergencyContact?.relation], ['Emergency number', c.emergencyContact?.phone]]} />
    <Section title="Academic information" rows={[['Class', c.class?.name], ['Section', c.section], ['Roll number', c.rollNumber], ['Admission number', c.studentId], ['Enrolled on', c.enrollmentDate && formatDate(c.enrollmentDate)]]} />
    <Section title="Medical information" rows={[['Allergies', [].concat(c.medicalInfo?.allergies || []).join(', ')], ['Medications', [].concat(c.medicalInfo?.medications || []).join(', ')], ['Emergency notes', c.medicalInfo?.emergencyNotes]]} />
  </div>
);

const ParentChildren = () => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingChild, setViewingChild] = useState(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/parents/dashboard');
      setChildren(response.data?.dashboard?.parent?.children || []);
    } catch (error) {
      console.error('Error fetching children:', error);
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;
  if (viewingChild) return <Profile child={viewingChild} onBack={() => setViewingChild(null)} />;

  return (
    <div className="space-y-6">
      <Hero title="My Children" subtitle="Profiles and records of your linked children" />

      {children.length === 0 ? (
        <EmptyState
          icon={FiUsers}
          title="No Students Associated"
          description="There are currently no student accounts linked to your guardian profile."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {children.map((child) => (
            <div
              key={child._id}
              className="rounded-3xl p-6 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-xl motion-safe:hover:-translate-y-1 transition-all h-full flex flex-col justify-between bg-white dark:bg-[#162033]"
            >
              <div>
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {child.user?.name?.charAt(0) || 'S'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {child.user?.name}
                      </h3>
                      <StatusBadge status={child.status || 'active'} />
                    </div>
                    <p className="text-sm font-medium text-primary-600 dark:text-primary-400 mt-0.5">
                      {child.class?.name || 'Class Assigned'} • Section {child.section || 'A'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 font-semibold uppercase">Student ID</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {child.studentId || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold uppercase">Roll Number</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {child.rollNumber || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold uppercase">Gender</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 capitalize">
                      {child.gender || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold uppercase">Enrolled</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {child.enrollmentDate ? formatDate(child.enrollmentDate) : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-5 mt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setViewingChild(child)}
                  className="inline-flex items-center justify-center gap-1.5 flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 transition-colors"
                >
                  <FiEye className="text-sm" />
                  View
                </button>
                <Link
                  to="/parent/attendance"
                  className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Attendance
                </Link>
                <Link
                  to="/parent/results"
                  className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Results
                </Link>
                <Link
                  to="/parent/fees"
                  className="flex-1 py-2 text-center text-xs font-semibold rounded-lg bg-primary-50 dark:bg-primary-950/40 hover:bg-primary-100 text-primary-700 dark:text-primary-300 transition-colors"
                >
                  Fees
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default ParentChildren;
