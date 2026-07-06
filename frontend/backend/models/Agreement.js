const mongoose = require('mongoose');

const agreementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null,
  },
  scopeOfWork: {
    type: String,
    default: '',
  },
  paymentTerms: {
    type: String,
    default: '',
  },
  timeline: {
    start: Date,
    end: Date,
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'signed', 'completed'],
    default: 'draft',
  },
  signedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Agreement', agreementSchema);