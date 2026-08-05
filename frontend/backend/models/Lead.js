const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { 
    type: String, 
    default: '' 
  },
  email: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true
  },
  phone: { 
    type: String, 
    default: '' 
  },
  details: { 
    type: String, 
    default: '' 
  },
  source: { 
    type: String, 
    default: 'contact-form',
    enum: ['contact-form', 'exit-popup', 'whatsapp', 'direct', 'blog-cta']
  },
  status: {
    type: String,
    default: 'new',
    enum: ['new', 'contacted', 'converted', 'closed']
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
});

module.exports = mongoose.model('Lead', leadSchema);