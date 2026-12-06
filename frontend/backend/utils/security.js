// Small, dependency-free security helpers.

/**
 * Strip MongoDB operator keys ("$ne", "$gt", ...) from user input so a JSON body like
 * { "token": { "$ne": null } } can never be turned into a query operator.
 * Applied globally to req.body / req.query / req.params.
 */
function stripOperators(value, depth = 0) {
  if (depth > 20 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => stripOperators(v, depth + 1));
  for (const key of Object.keys(value)) {
    if (key.startsWith('$')) delete value[key];
    else value[key] = stripOperators(value[key], depth + 1);
  }
  return value;
}

function sanitizeInput(req, res, next) {
  if (req.body) stripOperators(req.body);
  if (req.params) stripOperators(req.params);
  // req.query is a getter in newer Express versions: sanitise in place
  if (req.query && typeof req.query === 'object') stripOperators(req.query);
  next();
}

/**
 * In-memory fixed-window rate limiter (per IP + limiter name).
 * Good enough for a single Node process on Hostinger.
 */
function rateLimit({ name, windowMs, max, message = 'Too many requests. Please try again in a few minutes.' }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs).unref();

  return (req, res, next) => {
    if (process.env.DISABLE_RATE_LIMIT === 'true') return next();
    const key = `${name}:${req.ip}`;
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ message });
    }
    next();
  };
}

/** Coerce a request value to a trimmed string (objects/arrays become ''). */
const asString = (v, max = 5000) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL_RE.test(v);

module.exports = { sanitizeInput, rateLimit, asString, isEmail, stripOperators };
