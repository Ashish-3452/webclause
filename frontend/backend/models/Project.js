const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['inquiry', 'in-progress', 'completed', 'on-hold'],
    default: 'inquiry',
  },
  description: {
    type: String,
    default: '',
  },
  milestones: [
    {
      title: String,
      completed: { type: Boolean, default: false },
    },
  ],
  timeline: {
    start: Date,
    end: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Project', projectSchema);