const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  passwordChangedAt: { type: Date, default: null }, // sessions issued before this are rejected
  role: { type: String, enum: ['client', 'admin'], default: 'client' },
  phone: { type: String, default: '' },
  company: { type: String, default: '' },
  avatar: { type: String, default: '' },
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpires: { type: Date, default: null },
  lastLoginAt: { type: Date, default: null }, // set every time a session token is issued
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  if (!this.isNew) this.passwordChangedAt = new Date();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Reset / invite links: only a SHA-256 of the token is stored, so a database leak cannot be used to take over accounts
userSchema.statics.hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
userSchema.methods.setResetToken = function (ms) {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = this.constructor.hashToken(token);
  this.resetPasswordExpires = Date.now() + ms;
  return token;
};

module.exports = mongoose.model('User', userSchema);