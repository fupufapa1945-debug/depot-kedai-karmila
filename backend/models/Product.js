const mongoose = require('mongoose');

const packagingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nama kemasan wajib diisi'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Harga kemasan wajib diisi'],
    min: [1, 'Harga harus lebih dari nol']
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nama produk wajib diisi'],
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Jenis produk wajib dipilih']
  },
  description: {
    type: String,
    required: [true, 'Deskripsi produk wajib diisi']
  },
  image: {
    type: String,
    required: [true, 'Gambar produk wajib diunggah']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  packagings: {
    type: [packagingSchema],
    validate: [
      (val) => val.length > 0,
      'Produk minimal harus memiliki satu kemasan'
    ]
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);