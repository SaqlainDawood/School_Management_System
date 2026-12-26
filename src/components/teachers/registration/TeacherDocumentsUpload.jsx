import React, { useRef, useState } from 'react';
import { FiUploadCloud, FiFileText, FiTrash2 } from 'react-icons/fi';
import {
  DOCUMENT_TYPES, DOCUMENT_TYPE_OPTIONS, MAX_DOCUMENTS, validateDocumentFile,
} from './teacherRegistrationConfig';

const formatSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/**
 * documents: [{ id, file, docType }]
 * Files are uploaded after the teacher account is created, one request per file.
 */
const TeacherDocumentsUpload = ({ documents, onChange, disabled }) => {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    const problems = [];
    const accepted = [];
    incoming.forEach((file) => {
      const problem = validateDocumentFile(file);
      if (problem) problems.push(problem);
      else if (documents.some((d) => d.file.name === file.name && d.file.size === file.size)) problems.push(`"${file.name}" is already added`);
      else accepted.push({ id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, file, docType: 'certificate' });
    });
    const room = MAX_DOCUMENTS - documents.length;
    if (accepted.length > room) problems.push(`You can attach up to ${MAX_DOCUMENTS} documents`);
    setError(problems.join(' · '));
    if (accepted.length && room > 0) onChange([...documents, ...accepted.slice(0, room)]);
  };

  const update = (id, patch) => onChange(documents.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  const remove = (id) => onChange(documents.filter((d) => d.id !== id));

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!disabled) addFiles(e.dataTransfer.files); }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button" tabIndex={0}
        aria-label="Upload professional documents"
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !disabled) { e.preventDefault(); inputRef.current?.click(); } }}
        className={`flex flex-col items-center justify-center text-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 cursor-pointer transition-colors
          focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
          ${dragOver ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/40 hover:border-indigo-400'}
          ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        <FiUploadCloud className="text-2xl text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Drag files here or click to browse</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          CV, certificates, experience letters · PDF, JPG, PNG or DOCX · max 4 MB each · optional
        </p>
      </div>
      <input
        ref={inputRef} type="file" multiple className="hidden"
        accept={[...DOCUMENT_TYPES, '.pdf', '.docx'].join(',')}
        onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
      />

      {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

      {documents.length > 0 && (
        <ul className="mt-3 space-y-2">
          {documents.map((d) => (
            <li key={d.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <FiFileText className="flex-shrink-0 text-indigo-600 dark:text-indigo-400" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{d.file.name}</p>
                  <p className="text-[11px] text-slate-400">{formatSize(d.file.size)}</p>
                </div>
              </div>
              <select
                aria-label={`Document type for ${d.file.name}`}
                value={d.docType}
                disabled={disabled}
                onChange={(e) => update(d.id, { docType: e.target.value })}
                className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-1.5"
              >
                {DOCUMENT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <button
                type="button" onClick={() => remove(d.id)} disabled={disabled}
                aria-label={`Remove ${d.file.name}`}
                className="self-end sm:self-auto p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <FiTrash2 />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TeacherDocumentsUpload;
