import { formatINR, formatDate, amountInWords } from '../../lib/agreements';
import { METHOD_LABELS, amountDue, displayStatus } from '../../lib/invoices';

// Printable invoice / receipt (paper look). Wrap in `.print-area` for PDF.
export default function InvoiceDocument({ invoice: inv, payment = {} }) {
  const agency = inv.agencyDetails || {};
  const c = inv.clientDetails || {};
  const due = amountDue(inv);
  const status = displayStatus(inv);
  const isTaxInvoice = Number(inv.taxRate) > 0 && agency.gstin;
  // First 2 digits of a GSTIN = state code. Different states → IGST, same state → CGST + SGST
  const interState = Boolean(agency.gstin && c.gstin && agency.gstin.slice(0, 2) !== c.gstin.slice(0, 2));
  const stamp = { paid: ['PAID', 'text-emerald-600 border-emerald-600'], cancelled: ['CANCELLED', 'text-gray-500 border-gray-500'], overdue: ['OVERDUE', 'text-red-600 border-red-600'], draft: ['DRAFT', 'text-gray-400 border-gray-400'] }[status];
  const upiId = agency.upiId || payment.upiId;
  const bank = agency.bankDetails || payment.bankDetails;

  return (
    <article className="agreement-paper relative bg-white text-gray-800 rounded-xl shadow-2xl shadow-black/30 overflow-hidden text-[13.5px] leading-relaxed">
      <header className="bg-[#0B0C10] text-white px-8 sm:px-12 py-7 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="text-2xl font-extrabold tracking-tight"><span className="text-[#00D4FF]">Web</span>Clause</div>
          <p className="text-xs text-gray-400 mt-1 max-w-xs">{agency.address}</p>
          <p className="text-xs text-gray-400">{agency.email} · {agency.phone}</p>
          {agency.gstin && <p className="text-xs text-gray-400">GSTIN: {agency.gstin}</p>}
        </div>
        <div className="text-right text-xs space-y-0.5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#00D4FF] font-semibold">{isTaxInvoice ? 'Tax Invoice' : 'Invoice'}</p>
          <p className="text-base font-bold font-mono">{inv.number}</p>
          <p className="text-gray-400">Issued: {formatDate(inv.issueDate || inv.createdAt)}</p>
          {inv.dueDate && <p className="text-gray-400">Due: {formatDate(inv.dueDate)}</p>}
        </div>
      </header>

      <div className="relative px-8 sm:px-12 py-8">
        {stamp && (
          <span className={`absolute right-8 sm:right-12 top-6 rotate-[-8deg] border-[3px] rounded-lg px-3 py-1 text-xl font-black tracking-widest opacity-70 ${stamp[1]}`}>
            {stamp[0]}
          </span>
        )}
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#00a5c4] font-bold mb-1">Billed to</p>
            <p className="font-bold text-[#0b1f4d]">{c.company || c.name}</p>
            {c.company && <p className="text-xs text-gray-600">Attn: {c.name}</p>}
            {[c.address, c.email, c.phone, c.gstin && `GSTIN: ${c.gstin}`].filter(Boolean).map((l, i) => <p key={i} className="text-xs text-gray-600">{l}</p>)}
          </div>
          <div className="sm:text-right sm:pr-36">
            {inv.title && (<><p className="text-[10px] uppercase tracking-[0.18em] text-[#00a5c4] font-bold mb-1">For</p><p className="font-semibold text-[#0b1f4d]">{inv.title}</p></>)}
            {inv.agreementId?.number && <p className="text-xs text-gray-600">Agreement: {inv.agreementId.number}</p>}
            {inv.projectId?.title && <p className="text-xs text-gray-600">Project: {inv.projectId.title}</p>}
          </div>
        </div>

        <table className="w-full border-collapse text-[13px] mt-8">
          <thead>
            <tr className="bg-[#f1f5f9] text-left text-[11px] uppercase tracking-wide text-gray-500">
              <th className="p-2.5 w-8">#</th><th className="p-2.5">Description</th><th className="p-2.5 text-right">Qty</th><th className="p-2.5 text-right">Rate</th><th className="p-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(inv.lineItems || []).map((it, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="p-2.5 text-gray-400">{i + 1}</td>
                <td className="p-2.5">{it.description}</td>
                <td className="p-2.5 text-right">{it.quantity}</td>
                <td className="p-2.5 text-right">{formatINR(it.rate)}</td>
                <td className="p-2.5 text-right font-medium">{formatINR(it.quantity * it.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-3">
          <dl className="w-full sm:w-80 text-[13px] space-y-1">
            <Row k="Subtotal" v={formatINR(inv.subtotal)} />
            {inv.discount > 0 && <Row k="Discount" v={`− ${formatINR(inv.discount)}`} />}
            {Number(inv.taxRate) > 0 && interState && <Row k={`IGST @ ${inv.taxRate}%`} v={formatINR(inv.taxAmount)} />}
            {Number(inv.taxRate) > 0 && !interState && (
              <>
                <Row k={`CGST @ ${inv.taxRate / 2}%`} v={formatINR(inv.taxAmount / 2)} />
                <Row k={`SGST @ ${inv.taxRate / 2}%`} v={formatINR(inv.taxAmount / 2)} />
              </>
            )}
            {Math.abs(inv.roundOff || 0) > 0 && <Row k="Round off" v={formatINR(inv.roundOff)} />}
            <div className="flex justify-between border-t-2 border-[#0b1f4d] pt-2 mt-2 text-base font-bold text-[#0b1f4d]"><dt>Total</dt><dd>{formatINR(inv.total)}</dd></div>
            {inv.amountPaid > 0 && <Row k="Paid" v={`− ${formatINR(inv.amountPaid)}`} />}
            {inv.amountPaid > 0 && (
              <div className={`flex justify-between font-bold ${due > 0 ? 'text-red-600' : 'text-emerald-600'}`}><dt>Balance due</dt><dd>{formatINR(due)}</dd></div>
            )}
          </dl>
        </div>
        <p className="text-right text-xs text-gray-500 italic mt-1">{amountInWords(inv.total)}</p>

        {inv.payments?.length > 0 && (
          <section className="mt-8 break-inside-avoid">
            <p className="text-[11px] uppercase tracking-wider font-bold text-[#0b1f4d] mb-2">Payments received</p>
            <table className="w-full text-[12.5px]">
              <tbody>
                {inv.payments.map((p) => (
                  <tr key={p._id} className="border-b border-gray-100">
                    <td className="py-1.5">{formatDate(p.paidAt)}</td>
                    <td className="py-1.5">{METHOD_LABELS[p.method] || p.method}</td>
                    <td className="py-1.5 text-gray-500 font-mono text-[11px]">{p.reference}</td>
                    <td className="py-1.5 text-right font-medium">{formatINR(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {due > 0 && inv.status !== 'cancelled' && (upiId || bank) && (
          <section className="mt-8 rounded-lg border border-gray-200 bg-[#f8fafc] p-4 break-inside-avoid">
            <p className="text-[11px] uppercase tracking-wider font-bold text-[#0b1f4d] mb-1">How to pay</p>
            {payment.online && <p className="text-xs text-gray-600">Pay online from your WebClause client portal (UPI, cards, net banking).</p>}
            {upiId && <p className="text-xs text-gray-700">UPI: <span className="font-mono font-semibold">{upiId}</span></p>}
            {bank && <p className="text-xs text-gray-700 whitespace-pre-line">Bank: {bank}</p>}
            <p className="text-[11px] text-gray-500 mt-1">Please mention <b>{inv.number}</b> in the payment remarks.</p>
          </section>
        )}

        {inv.notes && <p className="mt-6 text-xs text-gray-600 whitespace-pre-line">{inv.notes}</p>}
        <footer className="mt-10 pt-4 border-t border-gray-200 text-[10.5px] text-gray-500">
          This is a computer-generated {isTaxInvoice ? 'tax invoice' : 'invoice'} and does not require a physical signature. · {agency.website}
        </footer>
      </div>
    </article>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between text-gray-600"><dt>{k}</dt><dd>{v}</dd></div>
  );
}
