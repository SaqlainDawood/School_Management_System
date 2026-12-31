import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { FiSearch, FiChevronDown, FiCheck } from 'react-icons/fi';

const ClassCombobox = ({ classes, value, onChange, error, loading, disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);
  const listId = useId();
  const buttonId = useId();
  const selected = classes.find((c) => c._id === value);

  useEffect(() => {
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return classes;
    return classes.filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(q));
  }, [classes, query]);

  const capacityText = (c) => {
    const cap = Number(c.capacity) || 0;
    const n = (c.students || []).length;
    return cap > 0 ? `${n}/${cap} enrolled` : `${n} enrolled`;
  };
  const isFull = (c) => Number(c.capacity) > 0 && (c.students || []).length >= Number(c.capacity);

  return (
    <div className="mb-4" ref={wrapRef}>
      <label
        htmlFor={buttonId}
        className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
      >
        Academic Class <span className="text-rose-500 ml-1">*</span>
      </label>
      <div className="relative">
        <button
          id={buttonId}
          type="button" disabled={disabled || loading}
          data-field="class"
          aria-invalid={!!error}
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm text-left bg-white dark:bg-[#111827] transition-all outline-none
            ${error ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'}
            disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          <span className={selected ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}>
            {loading ? 'Loading classes…' : selected ? `${selected.name} — ${selected.code}` : 'Select a class'}
          </span>
          <FiChevronDown className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162033] shadow-lg overflow-hidden">
            <div className="relative border-b border-slate-100 dark:border-slate-800">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search classes…" aria-label="Search classes"
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-transparent outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
            <ul id={listId} role="listbox" className="max-h-60 overflow-y-auto py-1">
              {filtered.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">No classes found</li>}
              {filtered.map((c) => (
                <li key={c._id} role="option" aria-selected={c._id === value}>
                  <button
                    type="button"
                    onClick={() => { onChange(c._id); setOpen(false); setQuery(''); }}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60
                      ${c._id === value ? 'bg-indigo-50/70 dark:bg-indigo-950/30' : ''}`}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-slate-900 dark:text-slate-100 truncate">{c.name}</span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        {c.code} · {c.academicYear} · {capacityText(c)}{isFull(c) ? ' · Full' : ''}
                      </span>
                    </span>
                    {c._id === value && <FiCheck className="text-indigo-600 flex-shrink-0" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
};

export default ClassCombobox;
