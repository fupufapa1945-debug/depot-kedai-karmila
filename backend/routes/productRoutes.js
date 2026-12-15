const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Batch = require('../models/Batch');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Fungsi bantuan: Menghitung total stok LAYAK JUAL (belum kedaluwarsa & sisa > 0) untuk tiap kemasan
const attachSellableStock = async (products) => {
  // Tanggal hari ini mulai pukul 00:00:00 waktu server
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Ambil semua batch yang belum kedaluwarsa (expiryDate >= hari ini) dan sisa > 0
  const validBatches = await Batch.find({
    expiryDate: { $gte: today },
    remainingQty: { $gt: 0 }
  });

  return products.map((prod) => {
    const prodObj = prod.toObject();
    prodObj.packagings = prodObj.packagings.map((pkg) => {
      // Jumlahkan sisa stok dari semua batch layak jual milik kemasan ini
      const stock = validBatches
        .filter((b) => b.packagingId.toString() === pkg._id.toString())
        .reduce((sum, b) => sum + b.remainingQty, 0);

      return { ...pkg, sellableStock: stock };
    });
    return prodObj;
  });
};

// @route   GET /api/products
// @desc    Ambil daftar produk aktif (publik/pelanggan) + pencarian & filter jenis
router.get('/', async (req, res) => {
  try {
    const { search, category, includeInactive } = req.query;
    const query = {};

    // Jika bukan permintaan khusus dari halaman Pemilik, hanya tampilkan produk yang aktif
    if (includeInactive !== 'true') {
      query.isActive = true;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      query.category = category;
    }

    const products = await Product.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    const productsWithStock = await attachSellableStock(products);
    res.json(productsWithStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Ambil detail satu produk lengkap dengan sisa stok layak jual tiap kemasan
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    const [productWithStock] = await attachSellableStock([product]);
    res.json(productWithStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/products
// @desc    Pemilik menambah produk baru beserta kemasan & upload gambar
router.post('/', protect, authorize('pemilik'), upload.single('image'), async (req, res) => {
  try {
    const { name, category, description, packagings, isActive } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Gambar produk wajib diunggah (JPG/PNG/WebP max 2MB)' });
    }

    // Data packagings dikirim sebagai string JSON dari FormData frontend
    const parsedPackagings = typeof packagings === 'string' ? JSON.parse(packagings) : packagings;

    if (!parsedPackagings || parsedPackagings.length === 0) {
      return res.status(400).json({ message: 'Produk minimal harus memiliki satu kemasan' });
    }

    // Validasi harga tiap kemasan harus lebih dari 0
    for (const pkg of parsedPackagings) {
      if (!pkg.name || Number(pkg.price) <= 0) {
        return res.status(400).json({ message: 'Nama kemasan wajib diisi dan harga harus lebih dari 0' });
      }
    }

    const product = await Product.create({
      name,
      category,
      description,
      image: `/uploads/${req.file.filename}`,
      isActive: isActive !== undefined ? isActive : true,
      packagings: parsedPackagings
    });

    const populated = await product.populate('category', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Pemilik mengubah data produk & kemasannya
router.put('/:id', protect, authorize('pemilik'), upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    const { name, category, description, packagings, isActive } = req.body;
    const parsedPackagings = typeof packagings === 'string' ? JSON.parse(packagings) : packagings;

    // Cek aturan pedoman: Kemasan yang pernah digunakan dalam pesanan tidak boleh dihapus permanen
    if (parsedPackagings) {
      const newPkgIds = parsedPackagings.filter((p) => p._id).map((p) => p._id.toString());
      const removedPkgs = product.packagings.filter((oldPkg) => !newPkgIds.includes(oldPkg._id.toString()));

      for (const remPkg of removedPkgs) {
        const usedInOrder = await Order.findOne({ 'items.packagingId': remPkg._id });
        if (usedInOrder) {
          return res.status(400).json({
            message: `Kemasan "${remPkg.name}" tidak dapat dihapus karena sudah pernah dipakai dalam pesanan. Silakan nonaktifkan saja.`
          });
        }
      }

      for (const pkg of parsedPackagings) {
        if (!pkg.name || Number(pkg.price) <= 0) {
          return res.status(400).json({ message: 'Nama kemasan wajib diisi dan harga harus lebih dari 0' });
        }
      }
      product.packagings = parsedPackagings;
    }

    if (name) product.name = name;
    if (category) product.category = category;
    if (description) product.description = description;
    if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();
    const updated = await product.populate('category', 'name');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Pemilik menghapus produk (Aturan: dilarang jika pernah dipakai dalam pesanan)
router.delete('/:id', protect, authorize('pemilik'), async (req, res) => {
  try {
    // Cek apakah produk ini pernah ada dalam pesanan mana pun
    const usedInOrder = await Order.findOne({ 'items.product': req.params.id });
    if (usedInOrder) {
      return res.status(400).json({
        message: 'Produk ini sudah pernah digunakan dalam pesanan sehingga tidak boleh dihapus permanen. Silakan nonaktifkan produk.'
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    // Hapus juga batch terkait produk yang belum pernah dipesan ini
    await Batch.deleteMany({ product: req.params.id });

    res.json({ message: 'Produk berhasil dihapus permanen' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;