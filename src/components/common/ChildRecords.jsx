import React, { useEffect, useState } from 'react';
import Loader from './Loader';
import { card, Hero, Empty as EmptyState } from '../parent/ParentUI';
import api from '../../utils/api';

export { card };

// Child picker plus loading of one child's records
const ChildRecords = ({ title, type, field, children: render }) => {
  const [list, setList] = useState(null);
  const [childId, setChildId] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/parents/dashboard')
      .then((res) => {
        const kids = res.data.dashboard.childrenStats.map((c) => c.child);
        setList(kids);
        setChildId(kids[0]?._id || '');
      })
      .catch(() => setError('Could not load your children. Refresh to try again.'));
  }, []);

  useEffect(() => {
    if (!childId) return undefined;
    let current = true;
    setRows(null);
    setError('');
    api.get(`/api/parents/child/${childId}/${type}`)
      .then((res) => current && setRows(res.data[field]))
      .catch(() => current && setError('Could not load records. Refresh to try again.'));
    return () => { current = false; };
  }, [childId, type, field]);

  if (error) return <p className={card}>{error}</p>;
  if (!list) return <Loader />;
  if (!list.length) return <EmptyState title="No linked children" description="Please contact the school administration." />;

  return (
    <div className="space-y-5">
      <Hero title={title} subtitle="Records for your linked children" />
      <select aria-label="Child" className={card} value={childId} onChange={(e) => setChildId(e.target.value)}>
        {list.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.class?.name || 'No class'})</option>)}
      </select>
      {rows ? render(rows) : <Loader />}
    </div>
  );
};

export default ChildRecords;
