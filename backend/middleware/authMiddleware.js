const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 1. Middleware 'protect': Memastikan pengguna sudah login & akunnya aktif
const protect = async (req, res, next) => {
  let token;

  // Cek apakah header permintaan membawa 'Authorization: Bearer <token>'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Ambil teks token setelah kata 'Bearer '
      token = req.headers.authorization.split(' ')[1];

      // Verifikasi keaslian token menggunakan kunci rahasia di .env
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Cari data user di database berdasarkan ID di dalam token (tanpa mengambil password)
      req.user = await User.findById(decoded.id).select('-password');

      // Jika user tidak ditemukan (misal terhapus)
      if (!req.user) {
        return res.status(401).json({ message: 'Pengguna tidak ditemukan, silakan login ulang' });
      }

      // Aturan pedoman: Akun nonaktif tidak dapat masuk / bertransaksi
      if (!req.user.isActive) {
        return res.status(403).json({ message: 'Akun Anda telah dinonaktifkan oleh Pemilik' });
      }

      // Lolos pemeriksaan! Lanjut ke fungsi berikutnya
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Sesi tidak valid atau kedaluwarsa, silakan masuk kembali' });
    }
  } else {
    return res.status(401).json({ message: 'Akses ditolak, Anda belum masuk' });
  }
};

// 2. Middleware 'authorize': Membatasi akses berdasarkan peran (role)
// Contoh pemakaian: authorize('pemilik') atau authorize('kasir', 'pemilik')
const authorize = (...roles) => {
  return (req, res, next) => {
    // Jika peran user saat ini tidak ada di dalam daftar yang diizinkan
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Peran '${req.user.role}' tidak memiliki hak akses untuk tindakan ini`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };