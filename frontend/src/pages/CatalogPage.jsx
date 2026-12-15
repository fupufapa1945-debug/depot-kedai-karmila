import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, MilkOff, ArrowRight } from 'lucide-react';
import { API_URL, getImageUrl } from '../api';

const CatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [catRes, setRes] = await Promise.all([
          fetch(`${API_URL}/categories`),
          fetch(`${API_URL}/settings`)
        ]);
        setCategories(await catRes.json());
        setSettings(await setRes.json());
      } catch (err) {
        console.error(err);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedCategory) params.append('category', selectedCategory);

        const res = await fetch(`${API_URL}/products?${params.toString()}`);
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  // Fungsi bantuan: Mencari harga kemasan aktif termurah pada setiap produk
  const getLowestActivePrice = (packagings) => {
    const activePkgs = packagings.filter((p) => p.isActive);
    if (activePkgs.length === 0) return null;
    return Math.min(...activePkgs.map((p) => p.price));
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      {/* Hero Banner Warm & Creamy */}
      <div className="bg-linear-to-br from-[#F5EFE6] to-[#EADBC8] border border-[#E6D5B8] rounded-2xl p-5 sm:p-8 mb-6">
        <div className="max-w-2xl">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#3E2723] text-[#E6B87D] mb-3">
            Ambil Sendiri di Depot • Bayar Tunai
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3E2723] leading-tight">
            Kesegaran Susu Murni Setiap Hari di Kedai Karmila
          </h1>
          <p className="text-xs sm:text-sm text-[#5D4037] mt-2 leading-relaxed">
            Pesan susu segar, susu aneka rasa, dan yogurt untuk diambil hari ini di depot kami.
            Pembayaran dilakukan tunai saat pesanan diambil.
          </p>

          {settings && (
            <div className="mt-4 inline-flex flex-wrap items-center gap-2 bg-[#FDFBF7]/90 border border-[#D7C4A3] px-3.5 py-2 rounded-xl text-xs text-[#3E2723]">
              <Clock className="w-4 h-4 text-[#A65E3E] shrink-0" />
              <span>
                Buka: <strong>{settings.openTime} - {settings.closeTime}</strong>
              </span>
              <span className="text-[#D7C4A3]">|</span>
              <span>
                Batas pesan hari ini: <strong className="text-[#A65E3E]">{settings.orderDeadline}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pencarian & Filter Jenis */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8D6E63] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama susu atau yogurt..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5EFE6] border border-[#E6D5B8] text-sm text-[#3E2723] placeholder-[#8D6E63] focus:outline-none focus:border-[#A65E3E]"
          />
        </div>

        {/* Tombol Filter Kategori */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedCategory === ''
                ? 'bg-[#3E2723] text-[#FDFBF7]'
                : 'bg-[#F5EFE6] text-[#5D4037] border border-[#E6D5B8] hover:bg-[#EADBC8]'
            }`}
          >
            Semua Jenis
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setSelectedCategory(cat._id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat._id
                  ? 'bg-[#3E2723] text-[#FDFBF7]'
                  : 'bg-[#F5EFE6] text-[#5D4037] border border-[#E6D5B8] hover:bg-[#EADBC8]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Kartu Produk */}
      {loading ? (
        <div className="text-center py-12 text-sm text-[#795548]">Memuat katalog produk...</div>
      ) : products.length === 0 ? (
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-8 text-center">
          <MilkOff className="w-10 h-10 text-[#A65E3E] mx-auto mb-2" />
          <h3 className="font-bold text-base text-[#3E2723]">Produk Tidak Ditemukan</h3>
          <p className="text-xs sm:text-sm text-[#795548] mt-1">
            Tidak ada produk yang cocok dengan kata kunci atau jenis yang Anda pilih. Coba kata kunci lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {products.map((product) => {
            const lowestPrice = getLowestActivePrice(product.packagings);
            const totalSellableStock = product.packagings
              .filter((p) => p.isActive)
              .reduce((sum, p) => sum + (p.sellableStock || 0), 0);

            return (
              <Link
                key={product._id}
                to={`/produk/${product._id}`}
                className="group bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden hover:shadow-md transition flex flex-col"
              >
              <div className="relative aspect-4/3 bg-[#EADBC8] overflow-hidden">
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-[#3E2723]/90 text-[#FDFBF7] text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    {product.category?.name || 'Susu Segar'}
                  </span>
                  {totalSellableStock === 0 && (
                    <span className="absolute top-3 right-3 bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      Stok Habis
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-bold text-base text-[#3E2723] group-hover:text-[#A65E3E] transition">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#795548] line-clamp-2 mt-1">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E6D5B8] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#8D6E63] block">Mulai dari</span>
                      <span className="font-extrabold text-sm sm:text-base text-[#A65E3E]">
                        {lowestPrice !== null
                          ? `Rp ${lowestPrice.toLocaleString('id-ID')}`
                          : 'Belum tersedia'}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3E2723] bg-[#EADBC8] px-3 py-1.5 rounded-xl group-hover:bg-[#3E2723] group-hover:text-[#FDFBF7] transition">
                      Pilih <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CatalogPage;