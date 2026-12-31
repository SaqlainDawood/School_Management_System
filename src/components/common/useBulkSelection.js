import { useCallback, useState } from 'react';
import api from '../../utils/api';

export const MAX_BULK_DELETE = 500;

/** Selection is a set of IDs, so it survives paging, searching and filtering. */
const useBulkSelection = () => {
  const [selected, setSelected] = useState(() => new Set());

  const setMany = useCallback((ids, on) => {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  }, []);
  const clear = useCallback(() => setSelected(new Set()), []);

  return { selected, setMany, clear };
};

/** IDs of every record matching the current search and filters, across all pages. */
export const fetchAllIds = async (url, key, params) => {
  const ids = [];
  let page = 1;
  let totalPages = 1;
  do {
    // eslint-disable-next-line no-await-in-loop
    const res = await api.get(url, { params: { ...params, page, limit: 100 } });
    ids.push(...(res.data[key] || []).map((row) => row._id));
    totalPages = res.data.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages && ids.length <= MAX_BULK_DELETE);
  return ids;
};

export default useBulkSelection;
