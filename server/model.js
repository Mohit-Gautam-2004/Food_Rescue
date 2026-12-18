const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  quantity: { type: Number, min: 0, required: true },
  expiresAt: { type: Date, required: true },
  location: {
    type: { type: String, enum: ['Point'], required: true },
    claimedBy: [mongoose.Schema.Types.ObjectId],
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  }
});
schema.index({ location: '2dsphere' });

module.exports = mongoose.model('Listing', schema);