const mongoose = require('mongoose');

// Generic sequence counter, e.g. { _id: 'agreement-2026', seq: 12 }
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

counterSchema.statics.next = async function (key) {
  const doc = await this.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return doc.seq;
};

module.exports = mongoose.model('Counter', counterSchema);
