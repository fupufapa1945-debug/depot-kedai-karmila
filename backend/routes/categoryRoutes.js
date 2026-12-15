const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/categories
// @desc    Ambil semua jenis produk (bisa diakses publik untuk filter katalog)
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/categories
// @desc    Pemilik menambah jenis produk baru
router.post('/', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Nama jenis produk wajib diisi' });
    }

    // Aturan pedoman: Nama jenis harus unik (cek tanpa mempedulikan huruf besar/kecil)
    const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (exists) {
      return res.status(400).json({ message: 'Nama jenis produk sudah ada' });
    }

    const category = await Category.create({ name: name.trim() });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/categories/:id
// @desc    Pemilik mengubah nama jenis produk
router.put('/:id', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Nama jenis produk wajib diisi' });
    }

    const exists = await Category.findOne({
      _id: { $ne: req.params.id },
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
    });
    if (exists) {
      return res.status(400).json({ message: 'Nama jenis produk sudah digunakan jenis lain' });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name: name.trim() },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Jenis produk tidak ditemukan' });
    }

    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Pemilik menghapus jenis produk (Aturan: tidak boleh dihapus jika masih dipakai produk)
router.delete('/:id', protect, authorize('pemilik'), async (req, res) => {
  try {
    // Cek apakah ada produk yang masih menggunakan jenis ini
    const usedByProduct = await Product.findOne({ category: req.params.id });
    if (usedByProduct) {
      return res.status(400).json({
        message: 'Jenis produk ini tidak dapat dihapus karena masih digunakan oleh produk'
      });
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Jenis produk tidak ditemukan' });
    }

    res.json({ message: 'Jenis produk berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
