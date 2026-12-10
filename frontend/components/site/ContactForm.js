'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '../home/Icon';

const SERVICE_OPTIONS = ['Website Design', 'Website Development', 'E-Commerce Stores', 'Custom Web Apps', 'SEO & Performance', 'Maintenance & Support', 'Not sure yet'];
const BUDGETS = ['Under ₹5K', '₹5K – ₹15K', '₹15K – ₹30K', '₹30K+'];
const PLAN_BUDGET = { Starter: 'Under ₹5K', Growth: '₹5K – ₹15K', Professional: '₹15K – ₹30K', Premium: '₹30K+' };

const field = 'w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-3 text-[15px] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none transition focus:border-[#4b4ff0] focus:ring-4 focus:ring-indigo-500/10';
const label = 'block mb-1.5 text-sm font-medium text-gray-800 dark:text-gray-200';

// `service` and `plan` come from links like /contact?service=Website%20Design or /contact?plan=Growth
export default function ContactForm({ service = '', plan = '' }) {
  const [form, setForm] = useState(() => ({
    name: '',
    email: '',
    phone: '',
    service: SERVICE_OPTIONS.includes(service) ? service : '',
    budget: PLAN_BUDGET[plan] || '',
    details: plan ? `I am interested in the ${plan} plan.

` : '',
  }));
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const honeypot = new FormData(e.currentTarget).get('company_website') || '';
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'contact-form', pageUrl: window.location.pathname + window.location.search, company_website: honeypot }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || 'Could not send your message. Please try again or contact us on WhatsApp.');
      }
      setStatus('sent');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center text-center px-4">
        <span className="flex w-16 h-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Icon name="check" className="w-8 h-8" strokeWidth={2.4} />
        </span>
        <h2 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">Thank you, {form.name.split(' ')[0] || 'we got it'}!</h2>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed">Your enquiry has reached us. We will contact you within one working day to schedule your free consultation.</p>
        <Link href="/portfolio" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
          Meanwhile, see our work <Icon name="arrow" className="w-4 h-4" strokeWidth={2} />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="c-name" className={label}>Your name *</label>
          <input id="c-name" required maxLength={100} autoComplete="name" value={form.name} onChange={set('name')} className={field} placeholder="Full name" />
        </div>
        <div>
          <label htmlFor="c-phone" className={label}>Phone / WhatsApp *</label>
          <input id="c-phone" type="tel" required maxLength={20} autoComplete="tel" value={form.phone} onChange={set('phone')} className={field} placeholder="+91 98765 43210" />
        </div>
      </div>
      <div>
        <label htmlFor="c-email" className={label}>Email</label>
        <input id="c-email" type="email" maxLength={150} autoComplete="email" value={form.email} onChange={set('email')} className={field} placeholder="you@business.com" />
      </div>
      <div>
        <label htmlFor="c-service" className={label}>What do you need?</label>
        <select id="c-service" value={form.service} onChange={set('service')} className={field}>
          <option value="">Select a service</option>
          {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <fieldset>
        <legend className={label}>Budget</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BUDGETS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={form.budget === b}
              onClick={() => setForm({ ...form, budget: form.budget === b ? '' : b })}
              className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${form.budget === b ? 'border-[#4b4ff0] bg-indigo-50 text-[#4b4ff0] dark:bg-indigo-400/10 dark:text-[#a5a6ff]' : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-white/25'}`}
            >
              {b}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="c-details" className={label}>Tell us about your project *</label>
        <textarea id="c-details" required rows={5} maxLength={3000} value={form.details} onChange={set('details')} className={`${field} resize-y`} placeholder="Your business, what the website should do, any websites you like, and when you need it." />
      </div>

      {/* Honeypot: hidden from people, bots fill it in */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />

      {status === 'error' && <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}

      <button type="submit" disabled={status === 'sending'} className="w-full inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-[15px] font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all disabled:opacity-60">
        {status === 'sending' ? 'Sending…' : <>Get my free consultation <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} /></>}
      </button>
      <p className="text-center text-xs text-gray-500">
        We use your details only to reply to your enquiry. See our{' '}
        <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-gray-800 dark:hover:text-gray-300">Privacy Policy</Link>.
      </p>
    </form>
  );
}
