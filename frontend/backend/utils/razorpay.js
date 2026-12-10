// Minimal Razorpay client using the official REST API (no SDK dependency).
// Docs: https://razorpay.com/docs/api/orders/  &  https://razorpay.com/docs/payments/server-integration/nodejs/
const crypto = require('crypto');

// Trimmed, and surrounding quotes removed: values pasted into a hosting panel often carry them
const env = (name) => String(process.env[name] || '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
const keyId = () => env('RAZORPAY_KEY_ID');
const keySecret = () => env('RAZORPAY_KEY_SECRET');
const webhookSecret = () => env('RAZORPAY_WEBHOOK_SECRET');

const isEnabled = () => Boolean(keyId() && keySecret());
const isTestMode = () => keyId().startsWith('rzp_test_');

let ipLogged = false;
const logServerIp = () => {
  if (ipLogged) return;
  ipLogged = true;
  fetch('https://api.ipify.org?format=json')
    .then((r) => r.json())
    .then((d) => console.error(`[razorpay] this server's public IP is ${d.ip}: if the Razorpay API IP whitelist is on, add this IP there`))
    .catch(() => {});
};

const request = async (method, path, body) => {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'webclause-server/1.0 (+https://webclause.com)',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text().catch(() => '');
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    // not JSON: usually a firewall/proxy page between the server and Razorpay
  }
  if (!res.ok) {
    // Log enough to diagnose (never the keys): status, Razorpay's error, or the start of a non-JSON reply
    console.error(`[razorpay] ${method} ${path} → ${res.status}`, data?.error ? JSON.stringify(data.error) : text.replace(/\s+/g, ' ').slice(0, 300), `key=${keyId().slice(0, 9)}… len=${keyId().length}/${keySecret().length}`);
    // No Razorpay error body usually means the request was refused before reaching the API
    // (e.g. the account's API IP whitelist). Log this server's public IP once so it can be added there.
    if (!data?.error) logServerIp();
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
