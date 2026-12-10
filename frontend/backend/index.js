const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 👇 यह लाइन नई है — auth रूट्स को इम्पोर्ट कर रहे हैं
const authRoutes = require('./routes/auth');

const app = express();
app.disable('x-powered-by');
// Behind Hostinger's proxies. TRUST_PROXY_HOPS = how many proxies sit in front of Node, so req.ip is the
// visitor's real IP and a forged X-Forwarded-For header cannot dodge rate limits. Unset: trust all (old behaviour).
const hops = parseInt(process.env.TRUST_PROXY_HOPS, 10);
app.set('trust proxy', hops >= 0 ? hops : true);

// Diagnostic (temporary): send "X-WC-IP-Probe: 1" to log how proxy headers arrive. Logs at most 5 times.
let ipProbes = 0;
app.use((req, res, next) => {
  if (req.headers['x-wc-ip-probe'] === '1' && ipProbes < 5) {
    ipProbes += 1;
    const related = Object.keys(req.headers).filter((h) => /ip|forward|client|real|cdn|via/i.test(h)).map((h) => `${h}=${String(req.headers[h]).slice(0, 200)}`);
    console.log('[ip-probe]', `socket=${req.socket.remoteAddress}`, `req.ip=${req.ip}`, related.join(' | '));
  }
  next();
});

// Security headers for API responses (pages get theirs from next.config.mjs)
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Strict-Transport-Security': 'max-age=31536000',
  });
  next();
});
app.use(cors());
// 2mb: agreement signatures are sent as PNG images
app.use(
  express.json({
    limit: '2mb',
    // Keep the raw body: Razorpay webhook signatures are computed over the exact bytes
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith('/api/payments/')) req.rawBody = buf;
    },
  })
);
// Block MongoDB operator injection ({"$ne": null} etc.) in every request
app.use(require('./utils/security').sanitizeInput);
app.use('/api/clients', require('./routes/clients'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/agreements', require('./routes/agreements'));
app.use('/api/cms', require('./routes/cms'));
app.use('/api/client', require('./routes/client'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/blog', require('./routes/blog'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/revenue', require('./routes/revenue'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/bookings', require('./routes/bookings'));

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/webclause')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// 👇 यह लाइन नई है — /api/auth से जुड़ने वाली सभी रिक्वेस्ट authRoutes को भेजें
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => res.send('WebClause API running'));

const PORT = process.env.PORT || 5000;
module.exports = app;
// अगर यह फाइल स्टैंडअलोन चलाई जाए, तभी लिसन करें
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}