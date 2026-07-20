const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  source: { type: String, default: 'exit-popup' },  // exit-popup, contact-form
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lead', leadSchema);