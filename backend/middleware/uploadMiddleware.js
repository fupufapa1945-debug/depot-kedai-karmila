const multer = require('multer');
const path = require('path');

// 1. Atur lokasi penyimpanan dan nama file agar unik (tidak saling menimpa)
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/'); // Simpan di folder backend/uploads
  },
  filename(req, file, cb) {
    // Contoh hasil nama file: produk-1733291234567.jpg
    cb(null, `produk-${Date.now()}${path.extname(file.originalname).toLowerCase()}`);
  }
});

// 2. Filter jenis file: Hanya izinkan JPG, JPEG, PNG, dan WebP
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Format gambar tidak didukung! Gunakan JPG, PNG, atau WebP.'), false);
  }
};

// 3. Gabungkan konfigurasi dengan batas ukuran maksimal 2 MB (2 * 1024 * 1024 byte)
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter
});

module.exports = upload;