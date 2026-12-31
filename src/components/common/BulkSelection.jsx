import React, { useEffect, useRef } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import Button from '../forms/Button';

export const SelectBox = ({ checked, indeterminate = false, onChange, label }) => {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate && !checked; }, [indeterminate, checked]);
  return (
    <input
      ref={ref} type="checkbox" checked={checked} aria-label={label}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 rounded accent-indigo-600 cursor-pointer align-middle"
    />
  );
};

/** "Select this page" control plus, once something is selected, the bulk actions. */
export const BulkBar = ({ noun, selected, pageIds, total, onTogglePage, onSelectAll, selectingAll, onClear, onDelete }) => {
  const onPage = pageIds.filter((id) => selected.has(id)).length;
  const elsewhere = selected.size - onPage;
  return (
    <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
          <SelectBox
            checked={pageIds.length > 0 && onPage === pageIds.length} indeterminate={onPage > 0}
            onChange={onTogglePage} label={`Select all ${noun}s on this page`}
          />
          Select this page
        </label>
        {total > pageIds.length && (
          <button type="button" onClick={onSelectAll} disabled={selectingAll} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50">
            {selectingAll ? 'Selecting…' : `Select all ${total} matching results`}
          </button>
        )}
        {selected.size > 0 && (
          <span role="status" className="font-semibold text-slate-900 dark:text-white">
            {selected.size} selected{elsewhere > 0 ? ` (${elsewhere} not shown on this page)` : ''}
          </span>
        )}
      </div>
      {selected.size > 0 && (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onClear}>Cancel selection</Button>
          <Button variant="danger" size="sm" icon={FiTrash2} onClick={onDelete}>Delete selected ({selected.size})</Button>
        </div>
      )}
    </div>
  );
};
