'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Spinner } from '../../../components/agreements/ui';
import { PortalHeading, EmptyState } from '../../../components/portal/PortalShell';
import { InvoiceRow } from '../../../components/portal/Rows';
import { formatINR } from '../../../lib/agreements';
import { OPEN_STATUSES, amountDue, isOverdue } from '../../../lib/invoices';

export default function ClientInvoices() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    api
      .get('/client/invoices')
      .then((r) => alive && setData({ invoices: r.data?.invoices || [], payment: r.data?.payment || {} }))
      .catch(() => alive && setData({ invoices: [], payment: {} }));
    return () => {
      alive = false;
    };
  }, []);

  if (!data) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const { invoices, payment } = data;
  const unpaid = invoices.filter((i) => OPEN_STATUSES.includes(i.status) && amountDue(i) > 0);
  const others = invoices.filter((i) => !unpaid.includes(i));
  const due = unpaid.reduce((s, i) => s + amountDue(i), 0);
  const paid = invoices.reduce((s, i) => s + (i.amountPaid || 0), 0);
  const overdue = unpaid.filter(isOverdue).length;

  return (
    <>
      <PortalHeading title="Invoices & payments" text={payment.online ? 'Pay securely online by UPI, card, net banking or wallet. Every payment gets a receipt.' : 'Your invoices and receipts. Payment details are shown on each invoice.'} />
      {invoices.length === 0 ? (
        <EmptyState title="No invoices yet" text="Invoices appear here when a payment milestone is due. You will also get them by email." />
      ) : (
        <>
          <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 max-w-xl">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Amount due</p>
              <p className={`mt-2 text-2xl font-bold tabular-nums ${overdue ? 'text-red-300' : 'text-white'}`}>{formatINR(due)}</p>
              <p className="mt-1 text-xs text-gray-500">{overdue ? `${overdue} overdue` : unpaid.length ? `${unpaid.length} unpaid` : 'All paid'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Paid so far</p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-white">{formatINR(paid)}</p>
              <p className="mt-1 text-xs text-gray-500">{invoices.length} invoice{invoices.length === 1 ? '' : 's'}</p>
            </div>
          </div>
          {unpaid.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-4 text-lg font-semibold text-white">To pay</h2>
              <div className="space-y-3">{unpaid.map((i) => <InvoiceRow key={i._id} invoice={i} />)}</div>
            </section>
          )}
          {others.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">{unpaid.length ? 'History' : 'All invoices'}</h2>
              <div className="space-y-3">{others.map((i) => <InvoiceRow key={i._id} invoice={i} />)}</div>
            </section>
          )}
        </>
      )}
    </>
  );
}
