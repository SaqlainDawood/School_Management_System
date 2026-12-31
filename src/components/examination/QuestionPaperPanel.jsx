import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Button from '../forms/Button';
import { inputClass } from '../attendance/fields';
import { base, send, useLoad, Loaded, Pill, errorText } from './shared';

const download = async (url, filename) => {
  try {
    const res = await api.get(url, { responseType: 'blob' });
    const href = URL.createObjectURL(res.data);
    const a = Object.assign(document.createElement('a'), { href, download: filename });
    a.click();
    URL.revokeObjectURL(href);
  } catch (e) {
    toast.error(errorText(e));
  }
};

/** Upload, version history and (for managers) review of one question paper. */
const QuestionPaperPanel = ({ examId, paper, canUpload, canReview, onChanged }) => {
  const url = `${base}/${examId}/papers/${paper._id}`;
  const state = useLoad(`${url}/files`);
  const [file, setFile] = useState(null);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (request) => {
    setBusy(true);
    if (await send(request)) { setFile(null); setComment(''); await state.reload(); onChanged(); }
    setBusy(false);
  };
  const upload = () => {
    const body = new FormData();
    body.append('paper', file);
    run(api.post(`${url}/files`, body, { headers: { 'Content-Type': 'multipart/form-data' } }));
  };
  const review = (decision) => run(api.post(`${url}/review`, { decision, comment }));

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-300">Status: <Pill value={paper.paperStatus} /></p>
      {paper.paperFeedback && <p className="text-sm text-amber-700 dark:text-amber-300">Reviewer: {paper.paperFeedback}</p>}
      {canUpload && paper.paperStatus !== 'approved' && (
        <div className="card p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
          <input type="file" aria-label="Question paper file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files[0] || null)} className="text-sm text-slate-600 dark:text-slate-300" />
          <Button size="sm" onClick={upload} disabled={!file || busy}>Submit for review</Button>
          <span className="text-xs text-slate-500">PDF, DOC or DOCX, up to 4 MB</span>
        </div>
      )}
      <Loaded state={state}>
        {({ versions }) => (versions.length === 0 ? <p className="text-sm text-slate-500">No file has been uploaded yet.</p> : (
          <ul className="card p-0 divide-y divide-slate-100 dark:divide-slate-800">
            {versions.map((v) => (
              <li key={v._id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span>Version {v.version}: {v.filename}{v.review?.decision ? `, ${v.review.decision.replace('_', ' ')}` : ''}{v.review?.comment ? ` ("${v.review.comment}")` : ''}</span>
                <Button size="sm" variant="secondary" onClick={() => download(`${url}/files/${v._id}`, v.filename)}>Download</Button>
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
      {canReview && ['submitted', 'approved'].includes(paper.paperStatus) && (
        <div className="card p-4 space-y-3">
          <textarea className={inputClass} aria-label="Review comment" placeholder="Comment (required unless approving)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {paper.paperStatus === 'submitted' && <Button size="sm" disabled={busy} onClick={() => review('approved')}>Approve</Button>}
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => review('revision_required')}>Request revision</Button>
            {paper.paperStatus === 'submitted' && <Button size="sm" variant="danger" disabled={busy} onClick={() => review('rejected')}>Reject</Button>}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionPaperPanel;
