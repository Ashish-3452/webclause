const mongoose = require('mongoose');
const Counter = require('../models/Counter');
const { isPastValidity } = require('../models/Agreement');
const agency = require('../config/agency');
const { sendMail, escapeHtml } = require('./mailer');

const str = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v, { min = 0, max = 1e9 } = {}) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
};
const dateOrNull = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const isId = (v) => typeof v === 'string' && mongoose.Types.ObjectId.isValid(v);

// Drawn signatures arrive as PNG data URLs; keep them small and well-formed.
const MAX_SIGNATURE_BYTES = 300 * 1024;
const validateSignatureImage = (img) => {
  if (typeof img !== 'string' || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(img))
    return 'Please draw your signature';
  if (img.length > MAX_SIGNATURE_BYTES) return 'Signature image is too large';
  return null;
};

const clientIp = (req) => (req.ip || req.socket?.remoteAddress || '').replace(/^::ffff:/, '');

// Whitelist + normalise the editable fields an admin may send.
// Only keys present in `body` are returned, so partial updates work.
const pickEditableFields = (body = {}) => {
  const out = {};
  if ('title' in body) out.title = str(body.title, 200);
  if ('clientId' in body && isId(body.clientId)) out.clientId = body.clientId;
  if ('projectId' in body) out.projectId = isId(body.projectId) ? body.projectId : null;
  if ('template' in body) out.template = str(body.template, 50);
  if ('scopeOfWork' in body) out.scopeOfWork = str(body.scopeOfWork, 20000);
  if ('deliverables' in body && Array.isArray(body.deliverables))
    out.deliverables = body.deliverables.map((x) => str(x, 1000)).filter(Boolean).slice(0, 100);
  if ('exclusions' in body && Array.isArray(body.exclusions))
    out.exclusions = body.exclusions.map((x) => str(x, 1000)).filter(Boolean).slice(0, 100);
  if ('timeline' in body && body.timeline)
    out.timeline = { start: dateOrNull(body.timeline.start), end: dateOrNull(body.timeline.end) };
  if ('revisionRounds' in body) out.revisionRounds = num(body.revisionRounds, { max: 50 });
  if ('supportMonths' in body) out.supportMonths = num(body.supportMonths, { max: 60 });
  if ('lineItems' in body && Array.isArray(body.lineItems))
    out.lineItems = body.lineItems
      .map((i) => ({
        description: str(i?.description, 500),
        quantity: num(i?.quantity, { max: 100000 }),
        rate: num(i?.rate, { max: 1e8 }),
      }))
      .filter((i) => i.description || i.rate)
      .slice(0, 50);
  if ('discount' in body) out.discount = num(body.discount, { max: 1e9 });
  if ('taxRate' in body) out.taxRate = num(body.taxRate, { max: 28 });
  if ('paymentSchedule' in body && Array.isArray(body.paymentSchedule))
    out.paymentSchedule = body.paymentSchedule
      .map((m) => ({ label: str(m?.label, 200), percent: num(m?.percent, { max: 100 }), due: str(m?.due, 300) }))
      .filter((m) => m.label || m.percent)
      .slice(0, 20);
  if ('paymentTerms' in body) out.paymentTerms = str(body.paymentTerms, 5000);
  if ('terms' in body && Array.isArray(body.terms))
    out.terms = body.terms
      .map((t) => ({ heading: str(t?.heading, 200), body: str(t?.body, 10000) }))
      .filter((t) => t.heading || t.body)
      .slice(0, 60);
  if ('internalNotes' in body) out.internalNotes = str(body.internalNotes, 5000);
  if ('validUntil' in body) out.validUntil = dateOrNull(body.validUntil);
  if ('clientDetails' in body && body.clientDetails) {
    const c = body.clientDetails;
    out.clientDetails = {
      name: str(c.name, 200),
      email: str(c.email, 200).toLowerCase(),
      phone: str(c.phone, 50),
      company: str(c.company, 200),
      address: str(c.address, 500),
      gstin: str(c.gstin, 20).toUpperCase(),
    };
  }
  return out;
};

// Problems that must be fixed before an agreement can be sent to the client.
const validateForSending = (a) => {
  const errors = [];
  if (!a.title) errors.push('Title is required');
  if (!a.clientDetails?.email) errors.push('Client email is required');
  if (!a.clientDetails?.name) errors.push('Client name is required');
  if (!a.scopeOfWork && !(a.deliverables || []).length) errors.push('Add a project overview or at least one deliverable');
  if (!(a.terms || []).length) errors.push('Add the terms & conditions');
  if (a.total > 0) {
    const pct = (a.paymentSchedule || []).reduce((s, m) => s + (Number(m.percent) || 0), 0);
    if (Math.round(pct) !== 100) errors.push(`Payment schedule must add up to 100% (currently ${pct}%)`);
  }
  if (isPastValidity(a.validUntil)) errors.push('"Valid until" date is in the past');
  return errors;
};

const nextNumber = async () => {
  const year = new Date().getFullYear();
  const seq = await Counter.next(`agreement-${year}`);
  return `WC-AGR-${year}-${String(seq).padStart(4, '0')}`;
};

const agencySnapshot = () => ({
  name: agency.name,
  legalName: agency.legalName,
  address: agency.address,
  email: agency.email,
  phone: agency.phone,
  website: agency.website,
  gstin: agency.gstin,
  signatory: agency.signatory,
  signatoryDesignation: agency.signatoryDesignation,
});

// What a client is allowed to see: no internal notes, no IPs of agency staff.
const toClientView = (agreement) => {
  const a = agreement.toObject ? agreement.toObject() : { ...agreement };
  delete a.internalNotes;
  a.agencyDetails = a.agencyDetails || agencySnapshot();
  if (a.agencySignature) delete a.agencySignature.ip;
  if (a.agencySignature) delete a.agencySignature.userAgent;
  a.events = (a.events || [])
    .filter((e) => !['edited', 'recalled', 'duplicated'].includes(e.type))
    .map(({ type, actor, at }) => ({ type, actor, at }));
  return a;
};

// ---------- Notifications ----------
const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const notify = {
  sentToClient: (a) =>
    sendMail({
      to: a.clientDetails.email,
      subject: `Agreement ${a.number} is ready for your signature`,
      heading: 'Your agreement is ready',
      body: `<p>Hi ${escapeHtml(a.clientDetails.name)},</p>
        <p>Please review and sign the agreement <strong>${escapeHtml(a.title)}</strong> (${escapeHtml(a.number)}).</p>
        <p>Total value: <strong>${money(a.total)}</strong>${
          a.validUntil ? `<br/>Valid until: <strong>${new Date(a.validUntil).toDateString()}</strong>` : ''
        }</p>
        <p>You can sign online, request changes, or ask us any question from your client portal.</p>`,
      ctaText: 'Review & Sign',
      ctaUrl: portal(`/dashboard/agreements/view?id=${a._id}`),
    }),
  signedByClient: (a) =>
    Promise.all([
      sendMail({
        to: agency.notifyEmail,
        subject: `✅ ${a.clientDetails.name} signed ${a.number}`,
        heading: 'Agreement signed by client',
        body: `<p><strong>${escapeHtml(a.clientDetails.name)}</strong> signed <strong>${escapeHtml(a.title)}</strong> (${escapeHtml(
          a.number
        )}) worth <strong>${money(a.total)}</strong>.</p><p>Please countersign to activate it.</p>`,
        ctaText: 'Countersign now',
        ctaUrl: portal(`/admin/agreements/view?id=${a._id}`),
      }),
      sendMail({
        to: a.clientDetails.email,
        subject: `Thank you for signing ${a.number}`,
        heading: 'Thank you for signing!',
        body: `<p>Hi ${escapeHtml(a.clientDetails.name)},</p><p>We have received your signature on <strong>${escapeHtml(
          a.title
        )}</strong>. Our team will countersign shortly and you will receive a confirmation.</p>`,
        ctaText: 'View agreement',
        ctaUrl: portal(`/dashboard/agreements/view?id=${a._id}`),
      }),
    ]),
  countersigned: (a) =>
    sendMail({
      to: a.clientDetails.email,
      subject: `Agreement ${a.number} is now active`,
      heading: 'Your agreement is active 🎉',
      body: `<p>Hi ${escapeHtml(a.clientDetails.name)},</p><p><strong>${escapeHtml(
        a.title
      )}</strong> has been signed by both parties and is now active. You can download a copy anytime from your client portal.</p>`,
      ctaText: 'Download agreement',
      ctaUrl: portal(`/dashboard/agreements/view?id=${a._id}`),
    }),
  changesRequested: (a) =>
    sendMail({
      to: agency.notifyEmail,
      subject: `✏️ Changes requested on ${a.number}`,
      heading: 'Client requested changes',
      body: `<p><strong>${escapeHtml(a.clientDetails.name)}</strong> requested changes to <strong>${escapeHtml(
        a.title
      )}</strong>:</p><blockquote style="border-left:3px solid #6366f1;padding-left:12px;color:#111827;">${escapeHtml(
        a.changeRequest
      ).replace(/\n/g, '<br/>')}</blockquote>`,
      ctaText: 'Open agreement',
      ctaUrl: portal(`/admin/agreements/view?id=${a._id}`),
    }),
  declined: (a) =>
    sendMail({
      to: agency.notifyEmail,
      subject: `❌ ${a.number} declined by client`,
      heading: 'Agreement declined',
      body: `<p><strong>${escapeHtml(a.clientDetails.name)}</strong> declined <strong>${escapeHtml(a.title)}</strong>.</p>${
        a.declineReason
          ? `<p>Reason:</p><blockquote style="border-left:3px solid #ef4444;padding-left:12px;color:#111827;">${escapeHtml(
              a.declineReason
            )}</blockquote>`
          : ''
      }<p>Tip: a quick call within 24 hours often saves the deal.</p>`,
      ctaText: 'Open agreement',
      ctaUrl: portal(`/admin/agreements/view?id=${a._id}`),
    }),
};

module.exports = {
  pickEditableFields,
  validateForSending,
  nextNumber,
  agencySnapshot,
  toClientView,
  clientIp,
  notify,
  str,
  isId,
  validateSignatureImage,
};
