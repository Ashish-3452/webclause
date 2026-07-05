const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  section: {
    type: String,
    required: true,
    unique: true,  // जैसे 'hero', 'stats', 'services', 'pricing', 'testimonials', 'portfolio'
  },
  data: {
    type: mongoose.Schema.Types.Mixed,  // कोई भी JSON डेटा
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Content', contentSchema);