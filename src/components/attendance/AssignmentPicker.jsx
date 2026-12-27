import React, { useEffect, useState } from 'react';
import { Field, inputClass } from './fields';

/** Class first, then only the subjects that belong to that class (and this user). */
const AssignmentPicker = ({ assignments, value, onChange, disabled, teacherFilter = false }) => {
  const [classId, setClassId] = useState(() => value.split(':')[0] || '');
  const [teacherId, setTeacherId] = useState('');

  useEffect(() => { if (value) setClassId(value.split(':')[0]); }, [value]);

  const teachers = [...new Map(assignments.filter((a) => a.teacherId).map((a) => [a.teacherId, a.teacherName || 'Teacher'])).entries()];
  const pool = teacherId ? assignments.filter((a) => a.teacherId === teacherId) : assignments;
  const classes = [...new Map(pool.map((a) => [a.classId, a.className])).entries()];
  const subjects = pool.filter((a) => a.classId === classId);

  return (
    <>
      {teacherFilter && (
        <Field label="Teacher">
          <select
            className={inputClass} value={teacherId}
            onChange={(e) => { setTeacherId(e.target.value); setClassId(''); onChange(''); }}
          >
            <option value="">All teachers</option>
            {teachers.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </Field>
      )}
      <Field label="Class">
        <select
          className={inputClass} value={classId} disabled={disabled}
          onChange={(e) => { if (onChange('') !== false) setClassId(e.target.value); }}
        >
          <option value="">Select class</option>
          {classes.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </Field>
      <Field label="Subject">
        <select className={inputClass} value={value} disabled={disabled || !classId} onChange={(e) => onChange(e.target.value)}>
          <option value="">{classId ? 'Select subject' : 'Select a class first'}</option>
          {subjects.map((a) => <option key={a.key} value={a.key}>{a.subjectName}{a.subjectCode ? ` (${a.subjectCode})` : ''}</option>)}
        </select>
      </Field>
    </>
  );
};

export default AssignmentPicker;
