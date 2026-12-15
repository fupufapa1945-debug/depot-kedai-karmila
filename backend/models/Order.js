const mongoose = require('mongoose');

const batchAllocationSchema = new mongoose.Schema({
  batchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  qty: {
    type: Number,
    required: true
  }
}, { _id: false });

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: { type: String, required: true },
  packagingId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  packagingName: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true },
  allocations: [batchAllocationSchema]
});

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true
  },
  pickupTime: {
    type: String,
    required: [true, 'Jam pengambilan wajib diisi']
  },
  phone: {
    type: String,
    required: [true, 'Nomor HP wajib diisi']
  },
  notes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Baru', 'Disiapkan', 'Siap diambil', 'Diambil', 'Dibatalkan'],
    default: 'Baru'
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  paidAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);