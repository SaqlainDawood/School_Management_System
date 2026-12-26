import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';

/**
 * The class + subject pairs a user may take attendance for.
 *  - teacher: only their own assignments (server-resolved from the login)
 *  - admin:   every class with the subjects that class offers
 */
const useAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // The server returns own assignments to teachers and all of them to admins
      const res = await api.get('/api/attendance/my-sessions');
      setAssignments((res.data.assignments || []).map((x) => ({ ...x, key: `${x.classId}:${x.subjectId}` })));
      setPeriods(res.data.periods || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your classes and subjects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { assignments, periods, loading, error, reload: load };
};

export default useAssignments;
