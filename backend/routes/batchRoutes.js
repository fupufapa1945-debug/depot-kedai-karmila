const express = require('express');
const router = express.Router();
const Batch = require('../models/Batch');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/batches
// @desc    Pemilik melihat seluruh daftar batch beserta status layak jual / kedaluwarsa
router.get('/', protect, authorize('pemilik'), async (req, res) => {
  try {
    const batches = await Batch.find()
      .populate('product', 'name packagings')
      .sort({ expiryDate: 1 }); // Urutkan dari tanggal kedaluwarsa terdekat

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Format data agar langsung mencantumkan nama kemasan dan status layak jual/kedaluwarsa
    const formatted = batches.map((b) => {
      const bObj = b.toObject();
      let packagingName = 'Kemasan tidak ditemukan';

      if (bObj.product && bObj.product.packagings) {
        const pkg = bObj.product.packagings.find(
          (p) => p._id.toString() === bObj.packagingId.toString()
        );
        if (pkg) packagingName = pkg.name;
      }

      const expDate = new Date(bObj.expiryDate);
      expDate.setHours(0, 0, 0, 0);

      // Penanda layak jual atau kedaluwarsa berdasarkan waktu server
      const isExpired = expDate < today;

      return {
        ...bObj,
        packagingName,
        isExpired,
        statusLabel: isExpired ? 'Kedaluwarsa' : 'Layak Jual'
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/batches
// @desc    Pemilik menambahkan stok batch baru untuk suatu kemasan
router.post('/', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { productId, packagingId, productionDate, expiryDate, initialQty } = req.body;

    if (!productId || !packagingId || !productionDate || !expiryDate || !initialQty) {
      return res.status(400).json({ message: 'Semua data batch wajib diisi' });
    }

    // Aturan pedoman: Jumlah awal harus lebih dari nol
    if (Number(initialQty) <= 0) {
      return res.status(400).json({ message: 'Jumlah awal batch harus lebih dari nol' });
    }

    const prodDate = new Date(productionDate);
    const expDate = new Date(expiryDate);

    // Aturan pedoman: Tanggal kedaluwarsa tidak boleh sebelum tanggal produksi
    if (expDate < prodDate) {
      return res.status(400).json({
        message: 'Tanggal kedaluwarsa tidak boleh sebelum tanggal produksi'
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    const batch = await Batch.create({
      product: productId,
      packagingId,
      productionDate: prodDate,
      expiryDate: expDate,
      initialQty: Number(initialQty),
      remainingQty: Number(initialQty) // Sisa awal sama dengan jumlah awal (tidak diedit manual)
    });

    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/batches/:id
// @desc    Pemilik mengubah batch (Aturan: dilarang jika batch sudah pernah digunakan pesanan)
router.put('/:id', protect, authorize('pemilik'), async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch tidak ditemukan' });
    }

    // Cek apakah batch ini pernah dialokasikan di pesanan mana pun
    const usedInOrder = await Order.findOne({ 'items.allocations.batchId': batch._id });
    if (usedInOrder || batch.remainingQty < batch.initialQty) {
      return res.status(400).json({
        message: 'Batch yang sudah digunakan pesanan tidak dapat diubah tanggal atau jumlah awalnya'
      });
    }

    const { productionDate, expiryDate, initialQty } = req.body;
    const prodDate = productionDate ? new Date(productionDate) : batch.productionDate;
    const expDate = expiryDate ? new Date(expiryDate) : batch.expiryDate;

    if (expDate < prodDate) {
      return res.status(400).json({
        message: 'Tanggal kedaluwarsa tidak boleh sebelum tanggal produksi'
      });
    }

    if (initialQty !== undefined) {
      if (Number(initialQty) <= 0) {
        return res.status(400).json({ message: 'Jumlah awal harus lebih dari nol' });
      }
      batch.initialQty = Number(initialQty);
      batch.remainingQty = Number(initialQty);
    }

    batch.productionDate = prodDate;
    batch.expiryDate = expDate;

    await batch.save();
    res.json(batch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;