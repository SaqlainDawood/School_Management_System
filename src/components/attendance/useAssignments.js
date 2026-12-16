import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';

/**
 * The class + subject pairs a user may take attendance for.
 *  - teacher: only their own assignments (server-resolved from the login)
 *  - admin:   every class with the subjects that class offers
 */
const useAssignments = (mode) => {
  const [assignments, setAssignments] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (mode === 'teacher') {
        const res = await api.get('/api/attendance/my-sessions');
        setAssignments((res.data.assignments || []).map((a) => ({ ...a, key: `${a.classId}:${a.subjectId}` })));
        setPeriods(res.data.periods || []);
      } else {
        const [cRes, sRes] = await Promise.all([api.get('/api/classes'), api.get('/api/subjects')]);
        const subjectMap = new Map((sRes.data.subjects || []).map((s) => [String(s._id), s]));
        const list = [];
        (cRes.data.classes || [])
          .filter((c) => !c.status || c.status === 'active')
          .forEach((c) => {
            (c.subjects || []).forEach((e) => {
              const sid = String(e.subject?._id || e.subject || '');
              const meta = (typeof e.subject === 'object' && e.subject?.name ? e.subject : null) || subjectMap.get(sid);
              if (!sid || !meta) return;
              list.push({
                key: `${c._id}:${sid}`,
                classId: c._id,
                className: c.name,
                classCode: c.code,
                academicYear: c.academicYear,
                subjectId: sid,
                subjectName: meta.name,
                subjectCode: meta.code || '',
                studentCount: (c.students || []).length,
              });
            });
          });
        setAssignments(list);
        setPeriods([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your classes and subjects');
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => { load(); }, [load]);

  return { assignments, periods, loading, error, reload: load };
};

export default useAssignments;
