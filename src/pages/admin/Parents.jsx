import React, { useCallback, useEffect, useState } from 'react';
import api from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';

const box = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm';

const empty = { studentId: '', name: '', relationship: 'father', phone: '', email: '' };

const Parents = () => {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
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

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/api/parents/for-student', form);
      setMessage(`Parent created. Parent ID ${res.data.parentId}, temporary password ${res.data.temporaryPassword} (shown once)${res.data.emailSent ? '. Emailed to the parent.' : '. No email was sent.'}`);
      setForm(empty);
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'The parent account could not be created');
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, required) => (
    <input className={box} aria-label={label} placeholder={label} required={required} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );

  const act = async (p, action) => {
    let studentId;
    if (action === 'link' || action === 'unlink') {
      studentId = window.prompt(`Student ID to ${action}`);
      if (!studentId) return;
    } else if (!window.confirm(`${action} ${p.user?.name}?`)) return;
    try {
      const res = await api.post(`/api/parents/${p._id}/manage`, { action, studentId });
      setMessage(res.data.temporaryPassword ? `Parent ID ${res.data.parentId}, new password ${res.data.temporaryPassword} (shown once)${res.data.emailSent ? '. Emailed to the parent.' : '. No email was sent.'}` : 'Saved');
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
      <form onSubmit={create} className={`${box} space-y-2`}>
        <h2 className="font-semibold">Create parent for an enrolled student</h2>
        <div className="grid gap-2 md:grid-cols-3">
          {field('studentId', 'Student ID, e.g. STU-2627-01', true)}
          {field('name', 'Parent full name', true)}
          <select className={box} aria-label="Relationship" value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })}>
            <option value="father">Father</option><option value="mother">Mother</option><option value="guardian">Other Guardian</option>
          </select>
          {field('phone', 'Mobile number')}
          {field('email', 'Email (optional)')}
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 text-white px-3 py-2 disabled:opacity-50">{saving ? 'Creating…' : 'Create parent'}</button>
        </div>
      </form>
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
