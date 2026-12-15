const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// Fungsi bantuan untuk membuat token JWT yang berlaku selama 1 hari
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// @route   POST /api/auth/register
// @desc    Pendaftaran akun baru (Aturan pedoman: selalu berperan sebagai 'pelanggan')
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Cek apakah semua kolom sudah diisi
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    }

    // 2. Cek apakah email sudah pernah terdaftar (Aturan pedoman: email harus unik)
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email sudah terdaftar, gunakan email lain' });
    }

    // 3. Buat user baru (role dipaksa 'pelanggan' meski ada yang coba kirim role lain)
    const user = await User.create({
      name,
      email,
      password,
      role: 'pelanggan'
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Masuk ke aplikasi untuk semua peran (Pelanggan, Kasir, Pemilik)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Cari user berdasarkan email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Email tidak ditemukan' });
    }

    // 2. Cocokkan kata sandi dengan hash di database
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      // Aturan pedoman: Jika kata sandi salah, tampilkan pesan yang jelas
      return res.status(401).json({ message: 'Kata sandi yang Anda masukkan salah' });
    }

    // 3. Cek apakah akun aktif (Aturan pedoman: Akun nonaktif tidak dapat masuk)
    if (!user.isActive) {
      return res.status(403).json({ message: 'Akun Anda telah dinonaktifkan. Hubungi Pemilik depot.' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/auth/users
// @desc    Pemilik melihat semua daftar akun kasir dan pelanggan
router.get('/users', protect, authorize('pemilik'), async (req, res) => {
  try {
    // Ambil semua data user kecuali kolom password, urutkan dari yang terbaru
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/kasir
// @desc    Pemilik membuat akun baru khusus peran 'kasir'
router.post('/kasir', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email sudah digunakan' });
    }

    const kasir = await User.create({
      name,
      email,
      password,
      role: 'kasir',
      isActive: true
    });

    res.status(201).json({
      _id: kasir._id,
      name: kasir.name,
      email: kasir.email,
      role: kasir.role,
      isActive: kasir.isActive
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PATCH /api/auth/users/:id/toggle-active
// @desc    Pemilik menonaktifkan atau mengaktifkan kembali akun kasir/pelanggan
router.patch('/users/:id/toggle-active', protect, authorize('pemilik'), async (req, res) => {
  try {
    // Aturan pedoman: Pemilik tidak dapat menonaktifkan akun sendiri
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Pemilik tidak dapat menonaktifkan akunnya sendiri' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Akun tidak ditemukan' });
    }

    // Balikkan status aktif (true menjadi false, atau false menjadi true)
    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `Akun ${user.name} berhasil ${user.isActive ? 'diaktifkan' : 'dinonaktifkan'}`,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;