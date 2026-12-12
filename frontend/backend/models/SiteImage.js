const mongoose = require('mongoose');

const { Schema } = mongoose;

/*
 * An image uploaded from the admin panel for the public site (e.g. a portfolio screenshot).
 * Stored in MongoDB so it survives redeploys (the host's disk is not persistent).
 * Served publicly at /api/cms/images/:id. Images no website content refers to are removed after a day.
 */
const siteImageSchema = new Schema(
  {
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, maxlength: 120 },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteImage', siteImageSchema);
