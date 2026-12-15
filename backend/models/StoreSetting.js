const mongoose = require('mongoose');

const storeSettingSchema = new mongoose.Schema({
  openTime: {
    type: String,
    required: true,
    default: '08:00'
  },
  closeTime: {
    type: String,
    required: true,
    default: '20:00'
  },
  orderDeadline: {
    type: String,
    required: true,
    default: '19:00'
  }
}, { timestamps: true });

module.exports = mongoose.model('StoreSetting', storeSettingSchema);