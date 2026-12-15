const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  packagingId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  productionDate: {
    type: Date,
    required: [true, 'Tanggal produksi wajib diisi']
  },
  expiryDate: {
    type: Date,
    required: [true, 'Tanggal kedaluwarsa wajib diisi']
  },
  initialQty: {
    type: Number,
    required: [true, 'Jumlah awal wajib diisi'],
    min: [1, 'Jumlah awal harus lebih dari nol']
  },
  remainingQty: {
    type: Number,
    required: true,
    min: [0, 'Sisa stok tidak boleh minus']
  }
}, { timestamps: true });

module.exports = mongoose.model('Batch', batchSchema);