const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Batch = require('./models/Batch');
const StoreSetting = require('./models/StoreSetting');

dotenv.config();
connectDB();

const importData = async () => {
  try {
    // 1. Bersihkan data lama agar tidak bentrok saat seeder dijalankan ulang
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Batch.deleteMany();
    await StoreSetting.deleteMany();

    // 2. Buat Akun Pemilik Awal, 1 Akun Kasir Demo, dan 1 Akun Pelanggan Demo
    // (Password otomatis di-hash oleh middleware pre-save di User.js)
    await User.create([
      {
        name: 'Pemilik Kedai Karmila',
        email: 'pemilik@karmila.com',
        password: 'password123',
        role: 'pemilik',
        isActive: true
      },
      {
        name: 'Kasir Shift Pagi',
        email: 'kasir@karmila.com',
        password: 'password123',
        role: 'kasir',
        isActive: true
      },
      {
        name: 'Budi Pelanggan',
        email: 'pelanggan@karmila.com',
        password: 'password123',
        role: 'pelanggan',
        isActive: true
      }
    ]);

    // 3. Buat Pengaturan Jam Operasional Awal (08:00 - 21:00, batas pesan 20:00)
    await StoreSetting.create({
      openTime: '08:00',
      closeTime: '21:00',
      orderDeadline: '20:00'
    });

    // 4. Buat Jenis Produk Awal sesuai contoh pedoman
    const categories = await Category.create([
      { name: 'Susu Murni' },
      { name: 'Susu Rasa' },
      { name: 'Yogurt' }
    ]);

    // 5. Buat Contoh Produk Awal beserta Kemasannya
    const produk1 = await Product.create({
      name: 'Susu Murni Segar Original',
      category: categories[0]._id,
      description: 'Susu sapi murni segar pasteurisasi tanpa pemanis buatan, dipanen setiap pagi.',
      image: '/uploads/default-milk.png',
      isActive: true,
      packagings: [
        { name: 'Cup 200 ml', price: 6000, isActive: true },
        { name: 'Botol 250 ml', price: 8000, isActive: true },
        { name: 'Botol 1 Liter', price: 25000, isActive: true }
      ]
    });

    const produk2 = await Product.create({
      name: 'Susu Segar Rasa Cokelat Belgia',
      category: categories[1]._id,
      description: 'Perpaduan susu sapi segar dengan bubuk cokelat premium yang lembut dan creamy.',
      image: '/uploads/default-choco.png',
      isActive: true,
      packagings: [
        { name: 'Botol 250 ml', price: 10000, isActive: true },
        { name: 'Botol 1 Liter', price: 32000, isActive: true }
      ]
    });

    // 6. Buat Batch Stok Awal untuk Produk 1 (untuk uji coba metode FEFO)
    const today = new Date();
    const besok = new Date(today);
    besok.setDate(today.getDate() + 1); // Kedaluwarsa besok (prioritas pertama FEFO)
    const mingguDepan = new Date(today);
    mingguDepan.setDate(today.getDate() + 7); // Kedaluwarsa 7 hari lagi

    await Batch.create([
      {
        product: produk1._id,
        packagingId: produk1.packagings[1]._id, // Botol 250 ml
        productionDate: today,
        expiryDate: besok,
        initialQty: 10,
        remainingQty: 10
      },
      {
        product: produk1._id,
        packagingId: produk1.packagings[1]._id, // Botol 250 ml (Batch kedua)
        productionDate: today,
        expiryDate: mingguDepan,
        initialQty: 20,
        remainingQty: 20
      }
    ]);

    console.log('Data awal (Pemilik, Kasir, Pelanggan, Jam Operasional & Produk) berhasil diisi!');
    process.exit();
  } catch (error) {
    console.error(`Gagal mengisi data awal: ${error.message}`);
    process.exit(1);
  }
};

importData();