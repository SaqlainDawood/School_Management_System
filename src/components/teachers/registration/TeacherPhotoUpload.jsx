import React, { useRef, useState, useEffect } from 'react';
import { FiCamera, FiUpload, FiTrash2, FiUser } from 'react-icons/fi';
import { validateTeacherPhoto, PHOTO_TYPES } from './teacherRegistrationConfig';

const TeacherPhotoUpload = ({ file, onChange, error, uploading = false, progress = 0, existingUrl = '', onRemoveExisting, required = true }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (selected) => {
    if (!selected) return;
    const problem = validateTeacherPhoto(selected);
    if (problem) { setLocalError(problem); return; }
    setLocalError('');
    onChange(selected);
  };

  const shownError = localError || error;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); pick(e.dataTransfer.files?.[0]); }}
        onClick={() => !uploading && inputRef.current?.click()}
        role="button" tabIndex={0}
        aria-label="Upload teacher photo"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
        className={`relative flex-shrink-0 w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden cursor-pointer
          flex items-center justify-center border-2 border-dashed transition-colors
          focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900
          ${dragOver ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
            : shownError ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-400'}`}
      >
        {preview || existingUrl ? (
          <img src={preview || existingUrl} alt="Teacher preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <FiUser className="text-4xl" />
            <span className="text-[11px] mt-1 font-medium">Drop photo</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-slate-900/55 flex flex-col items-center justify-center text-white text-xs font-semibold">
            <svg className="animate-spin h-5 w-5 mb-1" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {progress}%
          </div>
        )}
        {!uploading && (preview || existingUrl) && (
          <span className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow">
            <FiCamera className="text-sm" />
          </span>
        )}
      </div>

      <div className="text-center sm:text-left">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Teacher Photograph {required && <span className="text-rose-500">*</span>}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          JPG, JPEG, PNG or WEBP · max 5 MB. A clear, front-facing professional photo works best.
        </p>
        <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
          <button
            type="button" disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <FiUpload /> {file || existingUrl ? 'Change photo' : 'Upload photo'}
          </button>
          {(file || existingUrl) && (
            <button
              type="button" disabled={uploading}
              onClick={() => {
                setLocalError('');
                if (inputRef.current) inputRef.current.value = '';
                if (file) onChange(null);
                else if (onRemoveExisting) onRemoveExisting();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <FiTrash2 /> Remove
            </button>
          )}
        </div>
        {file && <p className="mt-2 text-[11px] text-slate-400 truncate max-w-[16rem]">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>}
        {shownError && <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{shownError}</p>}
      </div>

      <input
        ref={inputRef} type="file" className="hidden"
        accept={PHOTO_TYPES.join(',')}
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }}
      />
    </div>
  );
};

export default TeacherPhotoUpload;
