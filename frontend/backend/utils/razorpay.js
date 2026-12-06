// Minimal Razorpay client using the official REST API (no SDK dependency).
// Docs: https://razorpay.com/docs/api/orders/  &  https://razorpay.com/docs/payments/server-integration/nodejs/
const crypto = require('crypto');

const keyId = () => process.env.RAZORPAY_KEY_ID || '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || '';
const webhookSecret = () => process.env.RAZORPAY_WEBHOOK_SECRET || '';

const isEnabled = () => Boolean(keyId() && keySecret());
const isTestMode = () => keyId().startsWith('rzp_test_');

const request = async (method, path, body) => {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.description || `Razorpay error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
};

// amount in rupees → Razorpay wants paise (integer)
const createOrder = ({ amount, receipt, notes }) =>
  request('POST', '/orders', { amount: Math.round(amount * 100), currency: 'INR', receipt, notes });

const fetchPayment = (paymentId) => request('GET', `/payments/${encodeURIComponent(paymentId)}`);

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// Signature returned to the browser by Checkout
const verifyPaymentSignature = ({ orderId, paymentId, signature }) => {
  if (!orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac('sha256', keySecret()).update(`${orderId}|${paymentId}`).digest('hex');
  return safeEqual(expected, signature);
};

// X-Razorpay-Signature header on webhooks (computed over the RAW body)
const verifyWebhookSignature = (rawBody, signature) => {
  if (!webhookSecret() || !rawBody || !signature) return false;
  const expected = crypto.createHmac('sha256', webhookSecret()).update(rawBody).digest('hex');
  return safeEqual(expected, signature);
};

module.exports = {
  keyId,
  isEnabled,
  isTestMode,
  createOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
  hasWebhookSecret: () => Boolean(webhookSecret()),
};
