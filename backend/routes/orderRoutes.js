const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Batch = require('../models/Batch');
const StoreSetting = require('../models/StoreSetting');
const { protect, authorize } = require('../middleware/authMiddleware');

// Fungsi bantuan: Mendapatkan waktu server saat ini dalam format "HH:mm"
const getCurrentTimeString = (dateObj) => {
  const hours = String(dateObj.getHours()).padStart(2, '0');
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Fungsi bantuan: Rentang awal & akhir hari ini (00:00:00 sampai 23:59:59)
const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// @route   POST /api/orders
// @desc    Pelanggan melakukan checkout dengan validasi jam & alokasi stok FEFO
router.post('/', protect, authorize('pelanggan'), async (req, res) => {
  try {
    const { items, pickupTime, phone, notes } = req.body;
    console.log('BODY CHECKOUT:', JSON.stringify(req.body, null, 2));

    // 1. Validasi kelengkapan form checkout
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Keranjang belanja tidak boleh kosong' });
    }
    if (!pickupTime || !phone) {
      return res.status(400).json({ message: 'Jam pengambilan dan nomor HP wajib diisi' });
    }

    // 2. Validasi Jam Operasional & Batas Pesanan berdasarkan waktu server
    const setting = await StoreSetting.findOne();
    if (!setting) {
      return res.status(500).json({ message: 'Pengaturan jam operasional depot belum diatur' });
    }

    const now = new Date();
    const currentTime = getCurrentTimeString(now);

    // Aturan pedoman: Jika waktu server sudah melewati batas pesanan, checkout ditolak
    if (currentTime > setting.orderDeadline) {
      return res.status(400).json({
        message: `Maaf, batas waktu pemesanan hari ini (${setting.orderDeadline}) telah berakhir`
      });
    }

    // Aturan pedoman: Jam pengambilan harus di antara jam buka & tutup, serta belum lewat saat checkout
    if (pickupTime < setting.openTime || pickupTime > setting.closeTime) {
      return res.status(400).json({
        message: `Jam pengambilan harus di antara jam buka (${setting.openTime}) dan jam tutup (${setting.closeTime})`
      });
    }
    if (pickupTime < currentTime) {
      return res.status(400).json({
        message: `Jam pengambilan (${pickupTime}) sudah terlewat dari waktu saat ini (${currentTime})`
      });
    }

    // 3. Proses validasi produk, harga server, dan alokasi stok FEFO (First Expired, First Out)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const processedItems = [];
    const batchUpdates = []; // Menampung rencana pemotongan stok sebelum dieksekusi permanen
    let totalAmount = 0;

    for (const item of items) {
      const qtyRequested = Number(item.qty);
      if (qtyRequested < 1) {
        return res.status(400).json({ message: 'Jumlah pesanan minimal 1' });
      }

      // Ambil data produk & harga resmi langsung dari server (bukan dari browser!)
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ message: 'Produk tidak tersedia atau sudah dinonaktifkan' });
      }

      const packaging = product.packagings.id(item.packagingId);
      if (!packaging || !packaging.isActive) {
        return res.status(400).json({ message: `Kemasan pada produk ${product.name} tidak tersedia` });
      }

      // Cari batch LAYAK JUAL (expiryDate >= hari ini & remainingQty > 0)
      // Diurutkan ascending berdasarkan expiryDate (FEFO: kedaluwarsa terdekat diambil duluan)
      const eligibleBatches = await Batch.find({
        product: product._id,
        packagingId: packaging._id,
        expiryDate: { $gte: todayStart },
        remainingQty: { $gt: 0 }
      }).sort({ expiryDate: 1, createdAt: 1 });

      // Hitung total stok layak jual yang tersedia
      const totalAvailable = eligibleBatches.reduce((sum, b) => sum + b.remainingQty, 0);

      // Aturan pedoman: Jika total stok layak jual tidak cukup, tolak seluruh checkout
      if (totalAvailable < qtyRequested) {
        return res.status(400).json({
          message: `Stok layak jual untuk ${product.name} (${packaging.name}) tidak mencukupi. Tersisa: ${totalAvailable}`
        });
      }

      // Alokasikan kebutuhan qty dari batch kedaluwarsa terdekat ke berikutnya
      let remainingToAllocate = qtyRequested;
      const itemAllocations = [];

      for (const batch of eligibleBatches) {
        if (remainingToAllocate === 0) break;

        const takeQty = Math.min(batch.remainingQty, remainingToAllocate);
        batch.remainingQty -= takeQty;
        remainingToAllocate -= takeQty;

        batchUpdates.push(batch); // Simpan ke antrean update
        itemAllocations.push({
          batchId: batch._id,
          qty: takeQty
        });
      }

      const subtotal = packaging.price * qtyRequested;
      totalAmount += subtotal;

      processedItems.push({
        product: product._id,
        productName: product.name,
        packagingId: packaging._id,
        packagingName: packaging.name,
        price: packaging.price,
        qty: qtyRequested,
        subtotal,
        allocations: itemAllocations
      });
    }

    // 4. Setelah SEMUA item lolos validasi stok, baru simpan pengurangan batch & buat pesanan
    for (const batch of batchUpdates) {
      await batch.save();
    }

    const order = await Order.create({
      customer: req.user._id,
      items: processedItems,
      totalAmount,
      pickupTime,
      phone,
      notes: notes || '',
      status: 'Baru'
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Pelanggan melihat riwayat pesanannya sendiri
router.get('/my-orders', protect, authorize('pelanggan'), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders/today
// @desc    Kasir & Pemilik melihat daftar pesanan hari ini
router.get('/today', protect, authorize('kasir', 'pemilik'), async (req, res) => {
  try {
    const { start, end } = getTodayRange();
    const orders = await Order.find({
      createdAt: { $gte: start, $lte: end }
    })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PATCH /api/orders/:id/status
// @desc    Kasir/Pemilik mengubah status pesanan sesuai urutan ketat & kembalikan stok jika Dibatalkan
router.patch('/:id/status', protect, authorize('kasir', 'pemilik'), async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
    }

    // Aturan pedoman: Transisi status wajib berurutan
    const allowedTransitions = {
      'Baru': ['Disiapkan', 'Dibatalkan'],
      'Disiapkan': ['Siap diambil'],
      'Siap diambil': ['Diambil'],
      'Diambil': [],
      'Dibatalkan': []
    };

    if (!allowedTransitions[order.status].includes(status)) {
      return res.status(400).json({
        message: `Perubahan status dari '${order.status}' ke '${status}' tidak diperbolehkan`
      });
    }

    // Jika dibatalkan (hanya boleh dari status 'Baru'), kembalikan stok ke batch masing-masing
    if (status === 'Dibatalkan') {
      for (const item of order.items) {
        for (const alloc of item.allocations) {
          await Batch.findByIdAndUpdate(alloc.batchId, {
            $inc: { remainingQty: alloc.qty } // Tambahkan kembali stoknya
          });
        }
      }
    }

    // Jika Diambil, sistem otomatis mencatat pembayaran tunai sebesar total pesanan
    if (status === 'Diambil') {
      order.paidAmount = order.totalAmount;
      order.paidAt = new Date();
    }

    order.status = status;
    await order.save();

    const updatedOrder = await Order.findById(order._id).populate('customer', 'name email');
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders/summary/today
// @desc    Pemilik melihat ringkasan hari ini (pesanan aktif, diambil, omzet, batch layak jual)
router.get('/summary/today', protect, authorize('pemilik'), async (req, res) => {
  try {
    const { start, end } = getTodayRange();
    const todayOrders = await Order.find({
      createdAt: { $gte: start, $lte: end }
    });

    // 1. Jumlah pesanan hari ini yang bukan Dibatalkan
    const activeOrdersCount = todayOrders.filter((o) => o.status !== 'Dibatalkan').length;

    // 2. Jumlah pesanan Diambil
    const completedOrders = todayOrders.filter((o) => o.status === 'Diambil');
    const completedOrdersCount = completedOrders.length;

    // 3. Omzet dari pesanan Diambil
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.paidAmount, 0);

    // 4. Jumlah batch yang masih layak dijual (belum kedaluwarsa & sisa > 0)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const sellableBatchesCount = await Batch.countDocuments({
      expiryDate: { $gte: todayStart },
      remainingQty: { $gt: 0 }
    });

    res.json({
      activeOrdersCount,
      completedOrdersCount,
      totalRevenue,
      sellableBatchesCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;