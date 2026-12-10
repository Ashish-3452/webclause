// Minimal Razorpay client using the official REST API (no SDK dependency).
// Docs: https://razorpay.com/docs/api/orders/  &  https://razorpay.com/docs/payments/server-integration/nodejs/
const crypto = require('crypto');
const https = require('https');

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

// Plain Node https (like Razorpay's own SDK), IPv4 only: some hosts' IPv6/fetch routes get refused upstream.
// Returns { status, headers, text }. Replaceable in tests via module.exports._transport.
const httpsTransport = (method, url, headers, body) =>
  new Promise((resolve, reject) => {
    const req = https.request(url, { method, headers: body ? { ...headers, 'Content-Length': Buffer.byteLength(body) } : headers, family: 4, timeout: 20000 }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('timeout', () => req.destroy(new Error('Razorpay request timed out')));
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });

const pickHeaders = (h = {}) =>
  ['server', 'content-type', 'content-length', 'via', 'x-cache', 'cf-ray', 'x-amz-cf-id', 'x-razorpay-request-id', 'request-id'].filter((k) => h[k]).map((k) => `${k}=${h[k]}`).join(' ');

const request = async (method, path, payload) => {
  const { status, headers, text } = await module.exports._transport(
    method,
    `https://api.razorpay.com/v1${path}`,
    {
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString('base64')}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'webclause-server/1.0 (+https://webclause.com)',
    },
    payload ? JSON.stringify(payload) : undefined
  );
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    // not JSON: usually a firewall/proxy page between the server and Razorpay
  }
  if (status < 200 || status >= 300) {
    // Log enough to diagnose (never the keys): status, Razorpay's error or the start of a non-JSON reply, response headers
    console.error(
      `[razorpay] ${method} ${path} → ${status}`,
      data?.error ? JSON.stringify(data.error) : `body="${String(text || '').replace(/\s+/g, ' ').slice(0, 300)}"`,
      `headers: ${pickHeaders(headers)}`,
      `key=${keyId().slice(0, 9)}… len=${keyId().length}/${keySecret().length} node=${process.version}`
    );
    // No Razorpay error body usually means the request was refused before reaching the API. Log this server's public IP once.
    if (!data?.error) logServerIp();
    const err = new Error(data?.error?.description || `Razorpay error (${status})`);
    err.status = status;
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
  _transport: httpsTransport,
  keyId,
  isEnabled,
  isTestMode,
  createOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
  hasWebhookSecret: () => Boolean(webhookSecret()),
};
