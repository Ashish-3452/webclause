'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../home/Icon';
import { loadCheckout } from '../../lib/razorpayCheckout';

const field = 'w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-3 text-[15px] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none transition focus:border-[#4b4ff0] focus:ring-4 focus:ring-indigo-500/10';
const label = 'block mb-1.5 text-sm font-medium text-gray-800 dark:text-gray-200';
const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const post = async (url, body) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return { status: res.status, data };
};

/** plans: [{ name, price, fit, advance }] */
export default function BookingForm({ plans, initialPlan = '', testMode = false }) {
  const [plan, setPlan] = useState(plans.some((p) => p.name === initialPlan) ? initialPlan : (plans.find((p) => p.popular) || plans[0]).name);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', city: '', details: '' });
  const [accept, setAccept] = useState(false);
  const [state, setState] = useState('form'); // form | paying | confirming | done
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // booking returned by the server
  const [pending, setPending] = useState(null); // { id, order } while the bank confirms

  const selected = plans.find((p) => p.name === plan);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Payment captured but not yet confirmed: check again every few seconds (the webhook usually finishes it)
  useEffect(() => {
    if (!pending) return undefined;
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      try {
        const res = await fetch(`/api/bookings/${pending.id}?order=${encodeURIComponent(pending.order)}`);
        const data = await res.json();
        if (data.status === 'paid') {
          clearInterval(timer);
          setResult(data);
          setPending(null);
          setState('done');
        }
      } catch {
        /* keep trying */
      }
      if (tries >= 20) clearInterval(timer);
    }, 4000);
    return () => clearInterval(timer);
  }, [pending]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!accept) return setError('Please accept the Terms and the Refund Policy to continue.');
    setState('paying');
    try {
      await loadCheckout();
      const { data: order } = await post('/api/bookings', { ...form, plan, accept: true });
      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        image: `${window.location.origin}/logo-icon.png`,
        prefill: order.prefill,
        notes: order.notes,
        theme: { color: '#4b4ff0' },
        modal: { ondismiss: () => setState('form') },
        handler: async (response) => {
          setState('confirming');
          try {
            const { status, data } = await post(`/api/bookings/${order.bookingId}/verify`, response);
            setResult(data);
            if (status === 202) setPending({ id: order.bookingId, order: order.orderId });
            else setState('done');
          } catch (err) {
            // Money may have been taken: keep checking instead of asking them to pay again
            setResult({ name: form.name, email: form.email, plan, amount: selected.advance, message: err.message });
            setPending({ id: order.bookingId, order: order.orderId });
          }
        },
      });
      rzp.on('payment.failed', (r) => {
        setError(r?.error?.description || 'Payment failed. No money was deducted. Please try again.');
        setState('form');
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setState('form');
    }
  };

  if (state === 'done' || state === 'confirming') {
    const done = state === 'done';
    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center text-center px-4" aria-live="polite">
        <span className={`flex w-16 h-16 items-center justify-center rounded-full ${done ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-indigo-500/15 text-[#4b4ff0] dark:text-[#a5a6ff]'}`}>
          {done ? <Icon name="check" className="w-8 h-8" strokeWidth={2.4} /> : <span className="w-7 h-7 rounded-full border-[3px] border-current border-t-transparent animate-spin" />}
        </span>
        <h2 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
          {done ? `Booking confirmed, ${(result?.name || form.name).split(' ')[0]}!` : 'Confirming your payment…'}
        </h2>
        {done ? (
          <>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed">
              We received your advance of <strong className="text-gray-900 dark:text-white">{inr(result?.amount)}</strong> for the <strong className="text-gray-900 dark:text-white">{result?.plan}</strong> plan. A receipt is on its way to <strong className="text-gray-900 dark:text-white">{result?.email}</strong>.
            </p>
            <ol className="mt-8 w-full max-w-md space-y-3 text-left text-sm">
              {[
                'We call you within one working day to understand your requirements.',
                'You get a written agreement with the final price. Your advance is deducted from it.',
                result?.newAccount ? 'Check your email to set your Client Portal password and follow the project.' : 'Log in to your Client Portal to see the receipt and follow the project.',
              ].map((t, i) => (
                <li key={t} className="flex gap-3 rounded-xl border border-gray-200 dark:border-white/10 p-3.5">
                  <span className="flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-400/10 text-xs font-bold text-[#4b4ff0] dark:text-[#a5a6ff]">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            {!result?.newAccount && (
              <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
                Go to Client Portal <Icon name="arrow" className="w-4 h-4" strokeWidth={2} />
              </Link>
            )}
          </>
        ) : (
          <p className="mt-3 max-w-md text-[15px] leading-relaxed">
            {pending
              ? result?.message || 'Your payment is being confirmed by the bank. This usually takes a few seconds, and you will also get an email.'
              : 'Please wait a moment and do not close this page.'}{' '}
            <strong className="text-gray-900 dark:text-white">Please do not pay again.</strong>
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className={label}>Choose your plan</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {plans.map((p) => {
            const on = p.name === plan;
            return (
              <button
                key={p.name}
                type="button"
                aria-pressed={on}
                onClick={() => setPlan(p.name)}
                className={`relative rounded-2xl border p-4 text-left transition ${on ? 'border-[#4b4ff0] bg-indigo-50/60 ring-4 ring-indigo-500/10 dark:bg-indigo-400/10' : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/25'}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-900 dark:text-white">{p.name}</span>
                  <span className={`flex w-5 h-5 items-center justify-center rounded-full border-2 ${on ? 'border-[#4b4ff0] bg-[#4b4ff0] text-white' : 'border-gray-300 dark:border-white/25'}`}>
                    {on && <Icon name="check" className="w-3 h-3" strokeWidth={3.5} />}
                  </span>
                </span>
                <span className="mt-1 block text-sm">{p.price}</span>
                <span className="mt-0.5 block text-xs text-gray-500">{p.fit}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="b-name" className={label}>Your name *</label>
          <input id="b-name" required maxLength={100} autoComplete="name" value={form.name} onChange={set('name')} className={field} placeholder="Full name" />
        </div>
        <div>
          <label htmlFor="b-phone" className={label}>Phone / WhatsApp *</label>
          <input id="b-phone" type="tel" required maxLength={20} autoComplete="tel" value={form.phone} onChange={set('phone')} className={field} placeholder="+91 98765 43210" />
        </div>
        <div>
          <label htmlFor="b-email" className={label}>Email *</label>
          <input id="b-email" type="email" required maxLength={150} autoComplete="email" value={form.email} onChange={set('email')} className={field} placeholder="you@business.com" />
        </div>
        <div>
          <label htmlFor="b-company" className={label}>Business name</label>
          <input id="b-company" maxLength={100} autoComplete="organization" value={form.company} onChange={set('company')} className={field} placeholder="Optional" />
        </div>
      </div>
      <div>
        <label htmlFor="b-city" className={label}>City</label>
        <input id="b-city" maxLength={60} autoComplete="address-level2" value={form.city} onChange={set('city')} className={field} placeholder="Optional" />
      </div>
      <div>
        <label htmlFor="b-details" className={label}>What should the website do?</label>
        <textarea id="b-details" rows={4} maxLength={3000} value={form.details} onChange={set('details')} className={`${field} resize-y`} placeholder="Optional: your business, pages you need, websites you like. We will discuss everything on the call." />
      </div>

      <label className="flex items-start gap-3 text-sm cursor-pointer">
        <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#4b4ff0]" />
        <span>
          I agree to the{' '}
          <Link href="/terms-and-conditions" target="_blank" className="font-medium underline underline-offset-2">Terms</Link> and the{' '}
          <Link href="/refund-policy" target="_blank" className="font-medium underline underline-offset-2">Refund Policy</Link>. The advance is refunded in full if I cancel before work starts.
        </span>
      </label>

      {error && <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}

      <button type="submit" disabled={state === 'paying'} className="w-full inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-[15px] font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all disabled:opacity-60">
        {state === 'paying' ? 'Opening secure payment…' : <>Pay {inr(selected?.advance)} &amp; book {plan} <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} /></>}
      </button>
      <p className="flex items-center justify-center gap-2 text-center text-xs text-gray-500">
        <Icon name="shield" className="w-4 h-4 text-emerald-500" /> Secure payment by Razorpay: UPI, cards, net banking and wallets.
        {testMode && <span className="rounded bg-amber-100 dark:bg-amber-400/15 px-1.5 py-0.5 font-semibold text-amber-800 dark:text-amber-300">Test mode</span>}
      </p>
    </form>
  );
}
