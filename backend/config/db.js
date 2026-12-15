const mongoose = require('mongoose'); // 1. Memanggil library mongoose

// 2. Membuat fungsi untuk menyambungkan server ke MongoDB
const connectDB = async () => {
  try {
    // 3. Mencoba koneksi menggunakan alamat dari file .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    // 4. Jika berhasil, tampilkan pesan di terminal
    console.log(`MongoDB Terhubung: ${conn.connection.host}`);
  } catch (error) {
    // 5. Jika gagal, tampilkan pesan error dan hentikan server
    console.error(`Error Koneksi Database: ${error.message}`);
    process.exit(1);
  }
};

// 6. Ekspor fungsi ini agar bisa dipanggil oleh server.js
module.exports = connectDB;