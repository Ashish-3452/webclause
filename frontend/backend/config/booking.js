// Online booking from the Pricing page: the visitor pays a small advance to reserve a project slot.
// The advance is adjusted against the final project price and is fully refundable before work starts
// (see /refund-policy). Amounts are in rupees, GST-inclusive; override from .env without touching code:
//   BOOKING_ADVANCE=999                  same advance for every plan
//   BOOKING_ADVANCE_GROWTH=1999          one plan only (STARTER / GROWTH / PROFESSIONAL / PREMIUM)
//   BOOKING_ENABLED=false                hide online booking even when Razorpay is configured

const PLANS = [
  { name: 'Starter', from: 2500, to: 5000 },
  { name: 'Growth', from: 8000, to: 15000 },
  { name: 'Professional', from: 15000, to: 25000 },
  { name: 'Premium', from: 25000, to: 35000 },
];

const DEFAULT_ADVANCE = 999;

const amount = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 500000 ? n : null;
};

const advanceFor = (planName) => {
  const plan = PLANS.find((p) => p.name === planName);
  if (!plan) return null;
  return amount(process.env[`BOOKING_ADVANCE_${plan.name.toUpperCase()}`]) || amount(process.env.BOOKING_ADVANCE) || DEFAULT_ADVANCE;
};

const plans = () => PLANS.map((p) => ({ ...p, advance: advanceFor(p.name) }));
const findPlan = (name) => plans().find((p) => p.name === name) || null;
const switchedOn = () => String(process.env.BOOKING_ENABLED || '').toLowerCase() !== 'false';

module.exports = { plans, findPlan, advanceFor, switchedOn };
