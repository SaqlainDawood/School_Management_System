import React, { useCallback, useEffect, useState } from 'react';
import api from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';

const box = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm';

const Parents = () => {
  const [data, setData] = useState({ parents: [], total: 0, pages: 1 });
  const [filter, setFilter] = useState({ search: '', status: '', page: 1 });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/parents/manage', { params: filter });
      setData(res.data);
    } catch (e) {
      setMessage(e.response?.data?.message || 'Could not load parents');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const act = async (p, action) => {
    let studentId;
    if (action === 'link' || action === 'unlink') {
      studentId = window.prompt(`Student ID to ${action}`);
      if (!studentId) return;
    } else if (!window.confirm(`${action} ${p.user?.name}?`)) return;
    try {
      const res = await api.post(`/api/parents/${p._id}/manage`, { action, studentId });
      setMessage(res.data.temporaryPassword ? `Parent ID ${res.data.parentId}, new password ${res.data.temporaryPassword} (shown once)` : 'Saved');
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || 'The action could not be completed');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Parent Management" subtitle={`${data.total} parent accounts`} />
      <div className="flex flex-wrap gap-2">
        <input className={`${box} flex-1 min-w-[14rem]`} placeholder="Search name, Parent ID, email or phone" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value, page: 1 })} />
        <select className={box} value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value, page: 1 })}>
          <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>
      {message && <p className={box} role="status">{message}</p>}
      <div className={`${box} overflow-x-auto`}>
        <table className="w-full text-left">
          <thead><tr>{['Parent', 'Parent ID', 'Contact', 'Children', 'Status', 'Actions'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {data.parents.map((p) => (
              <tr key={p._id} className="border-t border-slate-200 dark:border-slate-800 align-top">
                <td className="p-2 font-semibold">{p.user?.name}</td>
                <td className="p-2 font-mono">{p.parentId || 'Not assigned'}</td>
                <td className="p-2">{p.user?.phone}<br />{p.user?.email?.endsWith('@noemail.invalid') ? 'No email' : p.user?.email}</td>
                <td className="p-2">{p.children.length ? p.children.map((c) => <div key={c._id}>{c.user?.name} ({c.studentId})</div>) : 'None'}</td>
                <td className="p-2">{p.user?.isActive ? 'Active' : 'Inactive'}</td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-2 text-indigo-600">
                    {['link', 'unlink', p.user?.isActive ? 'deactivate' : 'activate', 'reset', 'delete'].map((a) => (
                      <button key={a} type="button" className="capitalize hover:underline" onClick={() => act(p, a)}>{a === 'reset' ? 'Reset password' : a}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data.parents.length && <p className="p-4">No parents found. Enroll a student with a Parent Portal account to add one.</p>}
        {loading && <p className="p-4">Loading parents…</p>}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <button type="button" className={box} disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>Previous</button>
        <span>Page {filter.page} of {data.pages}</span>
        <button type="button" className={box} disabled={filter.page >= data.pages} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Next</button>
      </div>
    </div>
  );
};

export default Parents;
