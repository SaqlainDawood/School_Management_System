import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';

/** Device-local YYYY-MM-DD, used only until the server sends the school's date. */
const localToday = () => new Date().toLocaleDateString('en-CA');

/**
 * Class + subject pairs the user may work with. The server decides:
 * teachers get their own assignments, admins get every active pair.
 */
const useAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [today, setToday] = useState(localToday);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/attendance/my-sessions');
      setAssignments((res.data.assignments || []).map((a) => ({ ...a, key: `${a.classId}:${a.subjectId}` })));
      if (res.data.today) setToday(res.data.today);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your classes and subjects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { assignments, today, loading, error, reload: load };
};

export default useAssignments;
