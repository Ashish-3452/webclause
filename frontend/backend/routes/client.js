const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Agreement = require('../models/Agreement');
const authMiddleware = require('../middleware/auth');

// सुनिश्चित करें कि केवल क्लाइंट ही ये रूट एक्सेस करे
router.use(authMiddleware);

// क्लाइंट के सभी प्रोजेक्ट
router.get('/projects', async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const projects = await Project.find({ clientId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/client/projects/:id – एक प्रोजेक्ट की पूरी डिटेल
router.get('/projects/:id', async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const project = await Project.findOne({
      _id: req.params.id,
      clientId: req.user.id,          // ताकि दूसरे क्लाइंट का प्रोजेक्ट न दिखे
    });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// क्लाइंट के सभी एग्रीमेंट
router.get('/agreements', async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const agreements = await Agreement.find({ clientId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(agreements);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// एग्रीमेंट साइन करना (क्लाइंट द्वारा)
router.put('/agreements/:id/sign', async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const agreement = await Agreement.findOne({ _id: req.params.id, clientId: req.user.id });
    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }
    if (agreement.status !== 'sent') {
      return res.status(400).json({ message: 'Agreement can only be signed when status is "sent"' });
    }
    agreement.status = 'signed';
    agreement.signedAt = new Date();
    await agreement.save();
    res.json(agreement);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;