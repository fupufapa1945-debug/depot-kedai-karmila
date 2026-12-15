const express = require('express');
const router = express.Router();
const StoreSetting = require('../models/StoreSetting');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/settings
// @desc    Ambil jam operasional saat ini (publik, agar pelanggan tahu jam buka/tutup)
router.get('/', async (req, res) => {
  try {
    let setting = await StoreSetting.findOne();
    if (!setting) {
      setting = await StoreSetting.create({}); // Buat default jika belum ada
    }
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/settings
// @desc    Pemilik mengubah jam buka, jam tutup, dan batas waktu pemesanan
router.put('/', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { openTime, closeTime, orderDeadline } = req.body;

    if (!openTime || !closeTime || !orderDeadline) {
      return res.status(400).json({ message: 'Jam buka, jam tutup, dan batas waktu pemesanan wajib diisi' });
    }

    // Validasi logika waktu (format "HH:mm" bisa dibandingkan langsung secara string)
    if (openTime >= closeTime) {
      return res.status(400).json({ message: 'Jam buka harus lebih awal daripada jam tutup' });
    }

    // Aturan pedoman: Batas waktu harus berada sebelum atau pada jam tutup
    if (orderDeadline > closeTime) {
      return res.status(400).json({ message: 'Batas waktu pemesanan tidak boleh melewati jam tutup' });
    }

    let setting = await StoreSetting.findOne();
    if (!setting) {
      setting = new StoreSetting();
    }

    setting.openTime = openTime;
    setting.closeTime = closeTime;
    setting.orderDeadline = orderDeadline;
    await setting.save();

    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;