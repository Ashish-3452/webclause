const express = require('express');
const router = express.Router();
const Content = require('../models/Content');
const SiteImage = require('../models/SiteImage');
const multer = require('multer');
const authMiddleware = require('../middleware/auth');
const { rateLimit } = require('../utils/security');

// ---------- Images for the public site (portfolio screenshots) ----------
const MAX_IMAGE_MB = 5;
const DAY = 86400000;
// Checked against the file's first bytes, never the browser's claimed type (no SVG: it can carry scripts)
const SIGNATURES = [
  ['image/png', 'png', (b) => b.length > 8 && b.readUInt32BE(0) === 0x89504e47],
  ['image/jpeg', 'jpg', (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/gif', 'gif', (b) => b.length > 6 && b.toString('ascii', 0, 4) === 'GIF8'],
  ['image/webp', 'webp', (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP'],
];
const sniff = (buf) => SIGNATURES.find(([, , test]) => test(buf)) || null;
const isId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_IMAGE_MB * 1024 * 1024, files: 1 } }).single('file');
const uploadLimiter = rateLimit({ name: 'cms-upload', windowMs: 60 * 60 * 1000, max: 60, message: 'Too many uploads. Please try again in a while.' });

// Remove images older than a day that no saved website content refers to (replaced or never saved)
const pruneImages = async () => {
  const old = await SiteImage.find({ createdAt: { $lt: new Date(Date.now() - DAY) } }).select('_id').lean();
  if (!old.length) return;
  const used = JSON.stringify(await Content.find().select('data').lean());
  const unused = old.filter((i) => !used.includes(String(i._id))).map((i) => i._id);
  if (unused.length) await SiteImage.deleteMany({ _id: { $in: unused } });
};

// POST /api/cms/images (admin) — multipart "file"; returns the public URL to store in content
router.post('/images', authMiddleware, uploadLimiter, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  upload(req, res, async (err) => {
    try {
      if (err) {
        const big = err.code === 'LIMIT_FILE_SIZE';
        return res.status(big ? 413 : 400).json({ message: big ? `Images can be up to ${MAX_IMAGE_MB} MB. Try a JPG.` : 'Upload failed. Please try again.' });
      }
      if (!req.file) return res.status(400).json({ message: 'Choose an image to upload' });
      const type = sniff(req.file.buffer);
      if (!type) return res.status(415).json({ message: 'Only PNG, JPG, GIF or WebP images can be uploaded' });
      const base = String(req.file.originalname || '').replace(/\.[^.]*$/, '').replace(/[^\w\- ]+/g, '').trim().slice(0, 80) || 'image';
      const img = await SiteImage.create({ uploadedBy: req.user.id, name: `${base}.${type[1]}`, mime: type[0], size: req.file.size, data: req.file.buffer });
      pruneImages().catch((e) => console.error('[cms] prune images', e));
      res.status(201).json({ url: `/api/cms/images/${img._id}` });
    } catch (e) {
      console.error('[cms] upload', e);
      res.status(500).json({ message: 'Server error' });
    }
  });
});

// GET /api/cms/images/:id (public) — an image never changes after upload, so it can be cached for long
router.get('/images/:id', async (req, res) => {
  try {
    const img = isId(req.params.id) ? await SiteImage.findById(req.params.id) : null;
    if (!img) return res.status(404).json({ message: 'Image not found' });
    res.set({
      'Content-Type': img.mime,
      'Content-Length': img.size,
      'Content-Disposition': `inline; filename="${img.name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'",
      'Cross-Origin-Resource-Policy': 'same-site',
    });
    res.send(img.data);
  } catch (err) {
    console.error('[cms] image', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// किसी सेक्शन का कंटेंट लाएँ (पब्लिक)
router.get('/:section', async (req, res) => {
  try {
    const content = await Content.findOne({ section: req.params.section });
    if (!content) {
      return res.status(404).json({ message: 'Section not found' });
    }
    res.json(content);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// सभी सेक्शन्स की लिस्ट (एडमिन के लिए)
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const contents = await Content.find().sort({ section: 1 });
    res.json(contents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// सेक्शन अपडेट करें या नया बनाएँ (एडमिन)
router.put('/:section', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const { data } = req.body;
    if (!data) {
      return res.status(400).json({ message: 'Data is required' });
    }
    const content = await Content.findOneAndUpdate(
      { section: req.params.section },
      { section: req.params.section, data, updatedAt: new Date() },
      { upsert: true, returnDocument: 'after' }
    );
    res.json(content);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;