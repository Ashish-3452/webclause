import Logo, { LogoMark } from './Logo';

/*
 * White letterhead shared by agreements and invoices (screen + PDF).
 *   title: "Service Agreement" / "Tax Invoice"
 *   number: document number
 *   meta: [[label, value], ...] shown on the right (falsy values are skipped)
 *   badge: optional small line under the number (e.g. "Amendment · Version 2")
 */
export default function DocumentHeader({ agency = {}, title, number, meta = [], badge }) {
  const site = (agency.website || 'www.webclause.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const rows = meta.filter(([, v]) => v);

  return (
    <header className="relative bg-white">
      {/* Brand ribbon (logo gradient) */}
      <div className="h-1.5 bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]" />

      <div className="px-8 sm:px-12 pt-8 pb-6 flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        {/* Company */}
        <div className="min-w-0 max-w-sm">
          <Logo variant="dark" className="h-12 sm:h-14 w-auto -ml-1" alt={agency.name || 'WebClause'} />
          <div className="mt-4 space-y-0.5 text-[11.5px] leading-snug text-slate-500">
            {agency.legalName && agency.legalName !== agency.name && <p className="font-semibold text-slate-700">{agency.legalName}</p>}
            {agency.address && <p>{agency.address}</p>}
            <p>
              {[agency.email, agency.phone].filter(Boolean).join('  ·  ')}
            </p>
            <p className="text-[#4338ca] font-medium">{site}</p>
            {agency.gstin && (
              <p className="pt-0.5">
                <span className="font-semibold text-slate-700">GSTIN</span> {agency.gstin}
              </p>
            )}
          </div>
        </div>

        {/* Document */}
        <div className="sm:text-right">
          <p className="text-[22px] sm:text-[26px] font-extrabold uppercase tracking-[0.08em] leading-none text-[#1e1b4b]">{title}</p>
          <p className="inline-block mt-3 rounded-md bg-[#eef2ff] border border-[#c7d2fe] px-2.5 py-1 font-mono text-[13px] font-bold text-[#3730a3]">{number}</p>
          {badge && <p className="mt-1.5 text-[11px] font-semibold text-amber-600">{badge}</p>}
          {rows.length > 0 && (
            <dl className="mt-3 grid grid-cols-[auto_auto] sm:justify-end gap-x-4 gap-y-0.5 text-[11.5px]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-slate-400 sm:text-right">{k}</dt>
                  <dd className="font-semibold text-slate-700 sm:text-right">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-8 sm:mx-12 h-px bg-gradient-to-r from-[#c7d2fe] via-slate-200 to-transparent" />
    </header>
  );
}

/** Small branded footer line for documents */
export function DocumentFooterBrand({ agency = {} }) {
  const site = (agency.website || 'www.webclause.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="flex items-center gap-2 text-[10.5px] text-slate-400">
      <LogoMark className="w-4 h-4" />
      <span className="font-semibold text-slate-500">{agency.name || 'WebClause'}</span>
      <span>·</span>
      <span>{site}</span>
    </div>
  );
}
