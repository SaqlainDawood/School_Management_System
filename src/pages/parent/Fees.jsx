import React from 'react';
import ChildRecords from '../../components/common/ChildRecords';
import { card, Stat, Progress } from '../../components/parent/ParentUI';

const money = (n) => `Rs ${Number(n || 0).toLocaleString()}`;
const paidOf = (f) => (f.status === 'paid' ? f.amount : f.paidAmount || 0);
const dueOf = (f) => (['paid', 'waived'].includes(f.status) ? 0 : f.remainingAmount || Math.max(f.amount - paidOf(f), 0));
const isOverdue = (f) => dueOf(f) > 0 && new Date(f.dueDate) < new Date(new Date().toDateString());

const view = (fees) => {
  const sum = (list, pick) => list.reduce((t, f) => t + pick(f), 0);
  const active = fees.filter((f) => f.status !== 'waived');
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[['Total', sum(active, (f) => f.amount)], ['Paid', sum(active, paidOf)], ['Outstanding', sum(active, dueOf)], ['Overdue', sum(active.filter(isOverdue), dueOf)]].map(([l, v]) => <Stat key={l} label={l} value={money(v)} />)}
      </div>
      {sum(active, (f) => f.amount) > 0 && <Progress label="Payment progress" percent={(sum(active, paidOf) / sum(active, (f) => f.amount)) * 100} />}
      <section className={`${card} overflow-x-auto`}>
        {fees.length ? (
          <table className="w-full text-sm text-left">
            <thead><tr>{['Fee type', 'Due date', 'Amount', 'Paid', 'Balance', 'Status', 'Payments'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id} className="border-t border-slate-200 dark:border-slate-800 align-top">
                  <td className="p-2 capitalize">{f.feeType}</td><td className="p-2">{new Date(f.dueDate).toLocaleDateString()}</td>
                  <td className="p-2">{money(f.amount)}</td><td className="p-2">{money(paidOf(f))}</td><td className="p-2">{money(dueOf(f))}</td>
                  <td className="p-2 capitalize">{isOverdue(f) ? 'Overdue' : f.status}</td>
                  <td className="p-2">{f.paymentHistory?.length ? f.paymentHistory.map((p, i) => <div key={i}>{money(p.amount)}, {new Date(p.date).toLocaleDateString()}, {p.method}</div>) : 'None'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No fee records yet.</p>}
      </section>
    </>
  );
};

const Fees = () => <ChildRecords title="Fees" type="fees" field="fees">{view}</ChildRecords>;

export default Fees;
