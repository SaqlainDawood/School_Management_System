import React from 'react';
import { FiArrowLeft, FiUser, FiCalendar, FiDroplet, FiPhone, FiMapPin, FiUsers, FiHeart, FiShield, FiBookOpen, FiHash, FiLayers, FiAward, FiActivity } from 'react-icons/fi';
import StatusBadge from '../common/StatusBadge';
import { card } from './ParentUI';
import { formatDate, formatAddress } from '../../utils/helpers';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
};

export const Item = ({ icon: Icon, label, value, tone, wide }) => (
  <div className={`flex gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${wide ? 'sm:col-span-full' : ''}`}>
    <span className={`grid place-items-center w-9 h-9 shrink-0 rounded-lg ${TONES[tone]}`}><Icon size={16} /></span>
    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className={`mt-0.5 text-sm font-semibold break-words ${value ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>{value || 'Not provided'}</dd>
    </div>
  </div>
);

export const Panel = ({ icon: Icon, title, hint, tone, className = '', children }) => (
  <section className={`${card} ${className}`}>
    <div className="flex items-center gap-3 pb-4 mb-3 border-b border-slate-100 dark:border-slate-800">
      <span className={`grid place-items-center w-10 h-10 rounded-xl ${TONES[tone]}`}><Icon size={18} /></span>
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
    </div>
    {children}
  </section>
);

const Group = ({ title, children }) => (
  <div className="rounded-2xl border border-slate-100 dark:border-slate-800 p-2">
    <h3 className="px-3 pt-2 pb-1 text-sm font-bold text-slate-700 dark:text-slate-200">{title}</h3>
    <dl>{children}</dl>
  </div>
);

const toText = (v) => [].concat(v || []).map((x) => (typeof x === 'object' ? Object.entries(x).filter(([k]) => k !== '_id').map(([, y]) => y).filter(Boolean).join(', ') : x)).filter(Boolean).join('; ');

const ChildProfile = ({ child: c, onBack, onEdit }) => {
  const history = [['Academic history', toText(c.academicHistory)], ['Achievements', toText(c.achievements)], ['Extracurricular', toText(c.extracurricular)]].filter(([, v]) => v);
  const address = formatAddress(c.address?.current || c.address || c.user?.address);
  const gender = c.gender && c.gender.charAt(0).toUpperCase() + c.gender.slice(1);
  const medical = [
    ['Allergies', [].concat(c.medicalInfo?.allergies || []).join(', ')],
    ['Medications', [].concat(c.medicalInfo?.medications || []).join(', ')],
    ['Emergency notes', c.medicalInfo?.emergencyNotes],
  ].filter(([, v]) => v);

  return (
    <div className="space-y-5 animate-fade-in">
      {onBack && <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162033] px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:text-primary-600 hover:shadow transition">
        <FiArrowLeft /> Back to children
      </button>}
      {onEdit && (
        <button type="button" onClick={onEdit} className="rounded-full bg-primary-600 text-white px-5 py-2 text-sm font-semibold shadow-sm hover:shadow transition">Edit profile</button>
      )}

      <header className={`${card} !p-0 overflow-hidden`}>
        <div className="h-28 bg-gradient-to-r from-[#0f172a] via-indigo-900 to-primary-600" />
        <div className="px-5 sm:px-8 pb-6 flex flex-wrap items-end gap-5">
          {c.user?.avatar ? (
            <img src={c.user.avatar} alt={c.user?.name} className="-mt-12 w-28 h-28 rounded-3xl object-cover ring-4 ring-white dark:ring-[#162033] shadow-lg" />
          ) : (
            <div className="-mt-12 w-28 h-28 rounded-3xl ring-4 ring-white dark:ring-[#162033] shadow-lg bg-gradient-to-br from-primary-600 to-indigo-700 text-white text-4xl font-bold grid place-items-center">{c.user?.name?.charAt(0) || 'S'}</div>
          )}
          <div className="flex-1 min-w-[12rem] pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white break-words">{c.user?.name}</h1>
              <StatusBadge status={c.status || 'active'} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {[c.class?.name, c.section && `Section ${c.section}`, c.studentId && `Admission ${c.studentId}`, c.rollNumber && `Roll ${c.rollNumber}`].filter(Boolean).map((t) => (
                <span key={t} className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="grid xl:grid-cols-3 gap-5 items-start">
        <Panel icon={FiUser} title="Personal information" hint="Identity and contact details" tone="indigo" className="xl:col-span-2">
          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1">
            <Item tone="indigo" icon={FiUser} label="Full name" value={c.user?.name} />
            <Item tone="indigo" icon={FiCalendar} label="Date of birth" value={c.dateOfBirth && formatDate(c.dateOfBirth)} />
            <Item tone="indigo" icon={FiUsers} label="Gender" value={gender} />
            <Item tone="indigo" icon={FiDroplet} label="Blood group" value={c.bloodGroup} />
            <Item tone="indigo" icon={FiPhone} label="Phone number" value={c.phone || c.user?.phone} />
            <Item tone="indigo" icon={FiUser} label="Email" value={c.user?.email?.endsWith('@noemail.invalid') ? '' : c.user?.email} />
            <Item tone="indigo" icon={FiMapPin} label="Nationality" value={c.nationality} />
            <Item tone="indigo" icon={FiHeart} label="Religion" value={c.religion} />
            <Item tone="indigo" icon={FiMapPin} label="Address" value={address} wide />
            {c.address?.permanent && <Item tone="indigo" icon={FiMapPin} label="Permanent address" value={formatAddress(c.address.permanent)} wide />}
          </dl>
        </Panel>

        <Panel icon={FiBookOpen} title="Academic profile" hint="Enrollment record" tone="violet">
          <dl className="grid sm:grid-cols-2 xl:grid-cols-1 gap-1">
            <Item tone="violet" icon={FiBookOpen} label="Class" value={c.class?.name} />
            <Item tone="violet" icon={FiLayers} label="Section" value={c.section} />
            <Item tone="violet" icon={FiHash} label="Roll number" value={c.rollNumber} />
            <Item tone="violet" icon={FiAward} label="Admission number" value={c.studentId} />
            <Item tone="violet" icon={FiCalendar} label="Enrollment date" value={c.enrollmentDate && formatDate(c.enrollmentDate)} />
          </dl>
        </Panel>
      </div>

      <Panel icon={FiHeart} title="Family and emergency contact" hint="Who the school can reach" tone="emerald">
        <div className="grid md:grid-cols-3 gap-4">
          <Group title="Father">
            <Item tone="emerald" icon={FiUser} label="Name" value={c.fatherName} />
            <Item tone="emerald" icon={FiPhone} label="Contact number" value={c.fatherPhone} />
            <Item tone="emerald" icon={FiAward} label="Occupation" value={c.fatherOccupation} />
          </Group>
          <Group title="Mother">
            <Item tone="emerald" icon={FiUser} label="Name" value={c.motherName} />
            <Item tone="emerald" icon={FiPhone} label="Contact number" value={c.motherPhone} />
          </Group>
          <Group title="Emergency contact">
            <Item tone="emerald" icon={FiShield} label="Contact person" value={c.emergencyContact?.name} />
            <Item tone="emerald" icon={FiPhone} label="Contact number" value={c.emergencyContact?.phone} />
            <Item tone="emerald" icon={FiUsers} label="Relationship" value={c.emergencyContact?.relation} />
          </Group>
        </div>
      </Panel>

      {history.length > 0 && (
        <Panel icon={FiAward} title="History and activities" hint="Previous record" tone="violet">
          <dl className="grid sm:grid-cols-3 gap-1">
            {history.map(([l, v]) => <Item key={l} tone="violet" icon={FiAward} label={l} value={v} />)}
          </dl>
        </Panel>
      )}

      {medical.length > 0 && (
        <Panel icon={FiActivity} title="Medical information" hint="Health notes on record" tone="emerald">
          <dl className="grid sm:grid-cols-3 gap-1">
            {medical.map(([l, v]) => <Item key={l} tone="emerald" icon={FiActivity} label={l} value={v} />)}
          </dl>
        </Panel>
      )}
    </div>
  );
};

export default ChildProfile;
