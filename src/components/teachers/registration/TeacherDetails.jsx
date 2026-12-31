import React from 'react';
import { FiUser, FiBookOpen, FiPhone } from 'react-icons/fi';
import { Item, Panel } from '../../parent/ChildProfile';
import { card } from '../../parent/ParentUI';
import { formatDate, formatAddress } from '../../../utils/helpers';

const names = (list) => (list || []).map((x) => x.name).filter(Boolean).join(', ');

const TeacherDetails = ({ teacher: t, onEdit }) => {
  const date = (v) => v && formatDate(v);
  const contact = typeof t.emergencyContact === 'object' ? t.emergencyContact : { phone: t.emergencyContact };
  const panels = [
    ['Personal information', 'Identity and contact details', FiUser, 'indigo', [['Full name', t.user?.name], ['Email', t.user?.email], ['Phone number', t.phone || t.user?.phone], ['Date of birth', date(t.dateOfBirth)], ['Gender', t.gender], ['Address', formatAddress(t.address || t.user?.address)]]],
    ['Professional profile', 'Appointment record', FiBookOpen, 'violet', [['Teacher ID', t.teacherId], ['Designation', t.designation], ['Department', t.department], ['Qualification', t.qualification], ['Specialization', t.specialization], ['Experience', t.experience ? `${t.experience} years` : ''], ['Joining date', date(t.joinDate)], ['Classes', names(t.classes)], ['Subjects', names(t.subjects)]]],
    ['Emergency contact', 'Who the school can reach', FiPhone, 'emerald', [['Name', contact?.name], ['Relationship', contact?.relation || contact?.relationship], ['Phone number', contact?.phone]]],
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <header className={`${card} flex flex-wrap items-center gap-5`}>
        {t.user?.avatar ? (
          <img src={t.user.avatar} alt={t.user.name} className="w-28 h-28 rounded-3xl object-cover shadow-lg" />
        ) : (
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary-600 to-indigo-700 text-white text-4xl font-bold grid place-items-center">{t.user?.name?.charAt(0) || 'T'}</div>
        )}
        <div className="flex-1 min-w-[12rem]">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.user?.name}</h1>
          <p className="text-sm text-slate-500">{[t.designation, t.department, t.teacherId].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" onClick={onEdit} className="rounded-full bg-primary-600 text-white px-5 py-2 text-sm font-semibold">Edit profile</button>
      </header>
      {panels.map(([title, hint, icon, tone, rows]) => (
        <Panel key={title} title={title} hint={hint} icon={icon} tone={tone}>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1">
            {rows.map(([label, value]) => <Item key={label} icon={icon} tone={tone} label={label} value={value} />)}
          </dl>
        </Panel>
      ))}
    </div>
  );
};

export default TeacherDetails;
