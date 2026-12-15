const express = require('express'); // 1. Memanggil framework Express
const dotenv = require('dotenv'); // 2. Memanggil dotenv untuk baca file .env
const cors = require('cors'); // 3. Memanggil CORS untuk izin akses frontend nanti
const path = require('path'); // 4. Modul bawaan Node.js untuk mengatur jalur folder
const connectDB = require('./config/db'); // 5. Memanggil fungsi koneksi database

// 6. Memanggil seluruh file rute API
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const batchRoutes = require('./routes/batchRoutes');
const orderRoutes = require('./routes/orderRoutes');
const settingRoutes = require('./routes/settingRoutes');

// 7. Mengaktifkan pembacaan file .env
dotenv.config();

// 8. Menjalankan koneksi ke MongoDB Atlas
connectDB();

// 9. Membuat aplikasi server Express
const app = express();

// 10. Middleware bawaan
app.use(cors()); // Mengizinkan frontend React mengakses API ini
app.use(express.json()); // Mengizinkan server membaca data JSON dari frontend

// 11. Membuka akses publik khusus untuk folder 'uploads' agar gambar produk bisa tampil
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 12. Mendaftarkan seluruh endpoint API
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/settings', settingRoutes);

// 13. Route percobaan awal untuk memastikan server hidup
app.get('/', (req, res) => {
  res.send('API Depot Kedai Karmila berjalan dengan baik...');
});

// 14. Menentukan port server
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});