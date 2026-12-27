import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import Button from '../forms/Button';
import ConfirmDialog from '../common/ConfirmDialog';
import { inputClass } from '../attendance/fields';
import { base, send, useLoad, Loaded, Table, td, Pill } from './shared';

const Sheet = ({ data, url, editable, reload }) => {
  const [rows, setRows] = useState(data.rows);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { paper } = data;
  useEffect(() => { setRows(data.rows); setDirty(false); }, [data]);

  const set = (i, patch) => { setRows((list) => list.map((r, j) => (j === i ? { ...r, ...patch } : r))); setDirty(true); };
  const invalid = (r) => r.obtained !== null && r.obtained !== '' && (Number(r.obtained) < 0 || Number(r.obtained) > paper.totalMarks);
  const missing = rows.filter((r) => r.status === 'pending').length;

  const save = async (submit) => {
    setBusy(true);
    const entries = rows.map((r) => ({ studentId: r._id, status: r.status, obtained: r.obtained, remarks: r.remarks }));
    if (await send(api.put(url, { entries, submit }))) await reload();
    setBusy(false);
    setConfirm(false);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Total {paper.totalMarks}, pass {paper.passingMarks}. {missing} pending. <Pill value={paper.marksStatus} />
      </p>
      {paper.returnReason && <p className="text-sm text-amber-700 dark:text-amber-300">Returned: {paper.returnReason}</p>}
      <Table head={['Roll', 'Student', 'Status', 'Obtained', 'Result', 'Remarks']}>
        {rows.map((r, i) => (
          <tr key={r._id}>
            <td className={td}>{r.rollNumber}</td>
            <td className={td}>{r.name}<span className="block text-[11px] text-slate-500">{r.studentId}</span></td>
            <td className={td}>
              <select
                aria-label={`Status of ${r.name}`} className={`${inputClass} min-w-[7rem]`} disabled={!editable || busy} value={r.status}
                onChange={(e) => set(i, { status: e.target.value, obtained: e.target.value === 'present' ? r.obtained : null })}
              >
                {['pending', 'present', 'absent', 'exempt'].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
              </select>
            </td>
            <td className={td}>
              <input
                type="number" min="0" max={paper.totalMarks} step="0.5" aria-label={`Marks of ${r.name}`} disabled={!editable || busy}
                className={`${inputClass} w-24 ${invalid(r) ? 'border-rose-500' : ''}`}
                value={r.obtained ?? ''}
                onChange={(e) => set(i, e.target.value === '' ? { obtained: null, status: 'pending' } : { obtained: e.target.value, status: 'present' })}
              />
            </td>
            <td className={td}>
              {r.status === 'present' && r.obtained !== null ? <Pill value={Number(r.obtained) >= paper.passingMarks ? 'pass' : 'fail'} /> : <Pill value={r.status} />}
            </td>
            <td className={td}>
              <input className={`${inputClass} min-w-[9rem]`} aria-label={`Remarks for ${r.name}`} disabled={!editable || busy} value={r.remarks} onChange={(e) => set(i, { remarks: e.target.value })} />
            </td>
          </tr>
        ))}
      </Table>
      {editable && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" disabled={busy || !dirty || rows.some(invalid)} onClick={() => save(false)}>Save draft</Button>
          <Button disabled={busy || missing > 0 || !rows.length || rows.some(invalid)} onClick={() => setConfirm(true)}>Submit marks</Button>
        </div>
      )}
      <ConfirmDialog
        isOpen={confirm} onClose={() => setConfirm(false)} onConfirm={() => save(true)} loading={busy}
        title="Submit marks" message="After submitting, you cannot change these marks unless the administrator returns them." confirmText="Submit"
      />
    </div>
  );
};

const Gradebook = ({ examId, paperId, teacher = false, today, onChanged }) => {
  const url = `${base}/${examId}/papers/${paperId}/marks`;
  const state = useLoad(url);
  const reload = async () => { await state.reload(); onChanged?.(); };
  return (
    <Loaded state={state}>
      {(data) => {
        const open = data.exam.status === 'published' && (!today || data.paper.date <= today);
        return (
          <div className="space-y-2">
            {teacher && !open && <p className="text-sm text-amber-700 dark:text-amber-300">Marks entry opens once the examination is published and the paper date has arrived.</p>}
            <Sheet data={data} url={url} reload={reload} editable={open && ['draft', 'returned'].includes(data.paper.marksStatus)} />
          </div>
        );
      }}
    </Loaded>
  );
};

export default Gradebook;
