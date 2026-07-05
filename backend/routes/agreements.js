const express = require('express');
const router = express.Router();
const Agreement = require('../models/Agreement');
const authMiddleware = require('../middleware/auth');

// सभी एग्रीमेंट्स (एडमिन के लिए)
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const agreements = await Agreement.find()
      .populate('clientId', 'name email')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });
    res.json(agreements);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// एक एग्रीमेंट बनाएँ
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const { title, clientId, projectId, scopeOfWork, paymentTerms, timeline } = req.body;
    if (!title || !clientId) {
      return res.status(400).json({ message: 'Title and client are required' });
    }
    const agreement = new Agreement({ title, clientId, projectId, scopeOfWork, paymentTerms, timeline });
    await agreement.save();
    res.status(201).json(agreement);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// एक एग्रीमेंट अपडेट करें
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const agreement = await Agreement.findById(req.params.id);
    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }
    const { title, clientId, projectId, scopeOfWork, paymentTerms, timeline, status } = req.body;
    if (title) agreement.title = title;
    if (clientId) agreement.clientId = clientId;
    if (projectId !== undefined) agreement.projectId = projectId;
    if (scopeOfWork !== undefined) agreement.scopeOfWork = scopeOfWork;
    if (paymentTerms !== undefined) agreement.paymentTerms = paymentTerms;
    if (timeline) agreement.timeline = timeline;
    if (status) agreement.status = status;
    await agreement.save();
    res.json(agreement);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// एग्रीमेंट डिलीट करें
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const agreement = await Agreement.findById(req.params.id);
    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }
    await agreement.deleteOne();
    res.json({ message: 'Agreement deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;