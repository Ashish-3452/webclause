import { formatINR, formatDate, amountInWords, computeTotals } from '../../lib/agreements';

/*
 * The agreement as a formal, printable document ("paper" look in both themes).
 * Used by the admin preview, admin detail page and client portal.
 * Wrap with `.print-area` to make "Print / Save as PDF" output only this document.
 */
export default function AgreementDocument({ agreement: a, agency: agencyProp, preview = false }) {
  const agency = a.agencyDetails || agencyProp || {};
  const client = a.clientDetails?.name ? a.clientDetails : { name: a.clientId?.name, email: a.clientId?.email, company: a.clientId?.company };
  const totals = computeTotals(a);
  const schedule = a.paymentSchedule?.length ? totals.schedule : [];
  const hasPricing = (a.lineItems || []).some((i) => i.description || i.rate);
  const watermark = ['draft', 'cancelled', 'declined', 'expired'].includes(a.status) ? a.status.toUpperCase() : preview ? 'PREVIEW' : null;

  let section = 0;
  // Called as a function (not a component) so numbering follows render order
  const heading = (children) => (
    <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#0b1f4d] border-b-2 border-[#00b8db] pb-1.5 mb-3 mt-8">
      {++section}. {children}
    </h2>
  );

  return (
    <article className="agreement-paper relative bg-white text-gray-800 rounded-xl shadow-2xl shadow-black/30 overflow-hidden text-[13.5px] leading-relaxed">
      {watermark && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="text-[110px] font-black text-gray-900/[0.04] -rotate-30 select-none">{watermark}</span>
        </div>
      )}

      {/* Letterhead */}
      <header className="bg-[#0B0C10] text-white px-8 sm:px-12 py-7 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="text-2xl font-extrabold tracking-tight">
            <span className="text-[#00D4FF]">Web</span>Clause
          </div>
          <p className="text-xs text-gray-400 mt-1 max-w-xs">{agency.address}</p>
          <p className="text-xs text-gray-400">
            {agency.email} · {agency.phone}
          </p>
          {agency.gstin && <p className="text-xs text-gray-400">GSTIN: {agency.gstin}</p>}
        </div>
        <div className="text-right text-xs space-y-0.5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#00D4FF] font-semibold">Service Agreement</p>
          <p className="text-base font-bold font-mono">{a.number || 'WC-AGR-—'}</p>
          {a.version > 1 && <p className="text-amber-300">Amendment · Version {a.version}</p>}
          <p className="text-gray-400">Issued: {formatDate(a.sentAt || a.createdAt)}</p>
          {a.validUntil && <p className="text-gray-400">Valid until: {formatDate(a.validUntil)}</p>}
        </div>
      </header>

      <div className="relative px-8 sm:px-12 py-8">
        <h1 className="text-2xl font-bold text-[#0b1f4d] text-center">{a.title}</h1>
        <p className="text-center text-xs text-gray-500 mt-1">
          This Agreement is made on {formatDate(a.sentAt || a.createdAt)} between the following parties:
        </p>

        {/* Parties */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <Party label="Service Provider" name={agency.legalName || agency.name} lines={[agency.address, agency.email, agency.phone, agency.gstin && `GSTIN: ${agency.gstin}`]} />
          <Party
            label="Client"
            name={client?.company || client?.name}
            lines={[client?.company && `Attn: ${client?.name}`, client?.address, client?.email, client?.phone, client?.gstin && `GSTIN: ${client?.gstin}`]}
          />
        </div>

        {(a.scopeOfWork || a.deliverables?.length > 0) && (
          <>
            {heading('Project Overview & Scope')}
            {a.scopeOfWork && <p className="whitespace-pre-line">{a.scopeOfWork}</p>}
            {a.deliverables?.length > 0 && (
              <>
                <p className="font-semibold mt-4 mb-2">Deliverables included:</p>
                <ul className="space-y-1.5">
                  {a.deliverables.map((d, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[#00a5c4] font-bold">✓</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {a.exclusions?.length > 0 && (
              <>
                <p className="font-semibold mt-4 mb-2">Not included (available on request):</p>
                <ul className="space-y-1.5">
                  {a.exclusions.map((d, i) => (
                    <li key={i} className="flex gap-2 text-gray-600">
                      <span className="text-gray-400 font-bold">✕</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}

        {heading('Timeline & Support')}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Fact label="Start date" value={formatDate(a.timeline?.start)} />
          <Fact label="Target delivery" value={formatDate(a.timeline?.end)} />
          <Fact label="Revision rounds" value={a.revisionRounds ?? '—'} />
          <Fact label="Free support" value={a.supportMonths ? `${a.supportMonths} month${a.supportMonths > 1 ? 's' : ''}` : 'None'} />
        </div>

        {hasPricing && (
          <>
            {heading('Fees')}
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#f1f5f9] text-left text-[11px] uppercase tracking-wide text-gray-500">
                  <th className="p-2.5 w-8">#</th>
                  <th className="p-2.5">Description</th>
                  <th className="p-2.5 text-right">Qty</th>
                  <th className="p-2.5 text-right">Rate</th>
                  <th className="p-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {a.lineItems.map((it, i) => (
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
              <dl className="w-full sm:w-72 text-[13px] space-y-1">
                <Row k="Subtotal" v={formatINR(totals.subtotal)} />
                {totals.discount > 0 && <Row k="Discount" v={`− ${formatINR(totals.discount)}`} />}
                {Number(a.taxRate) > 0 && <Row k={`GST @ ${a.taxRate}%`} v={formatINR(totals.taxAmount)} />}
                <div className="flex justify-between border-t-2 border-[#0b1f4d] pt-2 mt-2 text-base font-bold text-[#0b1f4d]">
                  <dt>Total</dt>
                  <dd>{formatINR(totals.total)}</dd>
                </div>
              </dl>
            </div>
            <p className="text-right text-xs text-gray-500 italic mt-1">{amountInWords(totals.total)}</p>
            {!Number(a.taxRate) && <p className="text-xs text-gray-500 mt-2">Amounts are exclusive of GST unless stated.</p>}
          </>
        )}

        {(schedule.length > 0 || a.paymentTerms) && (
          <>
            {heading('Payment Schedule')}
            {schedule.length > 0 && (
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#f1f5f9] text-left text-[11px] uppercase tracking-wide text-gray-500">
                    <th className="p-2.5">Milestone</th>
                    <th className="p-2.5">Due</th>
                    <th className="p-2.5 text-right">%</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((m, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="p-2.5 font-medium">
                        {m.label}
                        {m.status === 'paid' && <span className="ml-2 text-[10px] font-bold text-emerald-600 uppercase">Paid</span>}
                      </td>
                      <td className="p-2.5 text-gray-600">{m.due}</td>
                      <td className="p-2.5 text-right">{m.percent}%</td>
                      <td className="p-2.5 text-right font-medium">{formatINR(m.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {a.paymentTerms && <p className="whitespace-pre-line mt-3 text-gray-700">{a.paymentTerms}</p>}
          </>
        )}

        {a.terms?.length > 0 && (
          <>
            {heading('Terms & Conditions')}
            <ol className="space-y-3">
              {a.terms.map((t, i) => (
                <li key={i} className="break-inside-avoid">
                  <p className="font-semibold text-[#0b1f4d]">
                    {section}.{i + 1} {t.heading}
                  </p>
                  <p className="text-gray-700 whitespace-pre-line text-justify">{t.body}</p>
                </li>
              ))}
            </ol>
          </>
        )}

        {/* Signatures */}
        <section className="break-inside-avoid mt-10">
          <p className="text-xs text-gray-500 mb-4">
            IN WITNESS WHEREOF, the parties have executed this Agreement electronically on the dates written below.
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            <SignatureBlock
              party="For the Client"
              sig={a.clientSignature}
              fallbackName={client?.name}
              legacySignedAt={!a.clientSignature && a.signedAt}
            />
            <SignatureBlock
              party={`For ${agency.name || 'WebClause'}`}
              sig={a.agencySignature}
              fallbackName={agency.signatory || 'Authorised Signatory'}
            />
          </div>
        </section>

        {/* Audit footer */}
        <footer className="mt-10 pt-4 border-t border-gray-200 text-[10.5px] text-gray-500 space-y-1">
          <p>
            Electronically executed via the {agency.name || 'WebClause'} Client Portal under Section 10A of the Information Technology
            Act, 2000.
          </p>
          {a.documentHash && (
            <p className="break-all">
              Document fingerprint (SHA-256): <span className="font-mono">{a.documentHash}</span>
            </p>
          )}
          <p>
            Ref: {a.number || a._id} {a.version > 1 ? `· v${a.version}` : ''} · {agency.website}
          </p>
        </footer>
      </div>
    </article>
  );
}

function Party({ label, name, lines }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-[#f8fafc] p-4">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#00a5c4] font-bold mb-1">{label}</p>
      <p className="font-bold text-[#0b1f4d]">{name || '—'}</p>
      {lines.filter(Boolean).map((l, i) => (
        <p key={i} className="text-xs text-gray-600">
          {l}
        </p>
      ))}
    </div>
  );
}

function Fact({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 p-3">
      <p className="text-[10px] uppercase tracking-wider text-gray-500">{label}</p>
      <p className="font-semibold text-[#0b1f4d] mt-0.5">{value}</p>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between text-gray-600">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function SignatureBlock({ party, sig, fallbackName, legacySignedAt }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500 font-bold">{party}</p>
      <div className="h-20 flex items-end border-b border-gray-300 my-2">
        {sig?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sig.image} alt={`Signature of ${sig.name}`} className="max-h-20 max-w-full object-contain" />
        ) : legacySignedAt ? (
          <span className="text-sm text-emerald-700 font-medium pb-2">Accepted electronically</span>
        ) : (
          <span className="text-xs text-gray-400 pb-2">Awaiting signature</span>
        )}
      </div>
      <p className="font-semibold text-[#0b1f4d]">{sig?.name || fallbackName || '—'}</p>
      {sig?.designation && <p className="text-xs text-gray-600">{sig.designation}</p>}
      {(sig?.signedAt || legacySignedAt) && (
        <p className="text-[11px] text-gray-500 mt-1">
          Signed: {formatDate(sig?.signedAt || legacySignedAt, true)} IST
          {sig?.ip ? ` · IP ${sig.ip}` : ''}
        </p>
      )}
    </div>
  );
}
