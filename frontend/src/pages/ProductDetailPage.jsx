import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, CheckCircle2, AlertCircle, Package } from 'lucide-react';
import { API_URL, getImageUrl } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addedMessage, setAddedMessage] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/products/${id}`);
        if (!res.ok) throw new Error('Produk tidak ditemukan');
        const data = await res.json();
        setProduct(data);

        // Otomatis pilih kemasan aktif pertama yang stoknya > 0
        const activePkgs = data.packagings.filter((p) => p.isActive);
        const availablePkg = activePkgs.find((p) => p.sellableStock > 0) || activePkgs[0];
        if (availablePkg) {
          setSelectedPkg(availablePkg);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleSelectPackage = (pkg) => {
    setSelectedPkg(pkg);
    setQty(1);
    setAddedMessage('');
  };

  const handleAddToCart = () => {
    if (!selectedPkg || selectedPkg.sellableStock <= 0) return;

    // Jika kasir atau pemilik mencoba pesan, beri tahu bahwa hanya pelanggan yang memesan
    if (user && user.role !== 'pelanggan') {
      alert('Akun Kasir/Pemilik tidak dapat melakukan pemesanan. Masuk sebagai Pelanggan.');
      return;
    }

    addToCart(product, selectedPkg, qty);
    setAddedMessage(`${product.name} (${selectedPkg.name}) ditambahkan ke keranjang!`);
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-[#795548]">Memuat detail produk...</div>;
  }

  if (!product || !product.isActive) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
        <h2 className="font-bold text-lg text-[#3E2723]">Produk Tidak Tersedia</h2>
        <p className="text-xs sm:text-sm text-[#795548] mt-1 mb-4">
          Produk ini tidak ditemukan atau sedang dinonaktifkan oleh depot.
        </p>
        <Link to="/" className="inline-block bg-[#3E2723] text-[#FDFBF7] px-4 py-2 rounded-xl text-xs font-semibold">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const activePackagings = product.packagings.filter((p) => p.isActive);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5D4037] hover:text-[#3E2723] mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
      </Link>

      <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Gambar Produk */}
        <div className="aspect-4/3 md:aspect-auto bg-[#EADBC8]">
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Informasi & Pilihan Kemasan */}
        <div className="p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EADBC8] text-[#3E2723] mb-2">
              {product.category?.name || 'Susu Segar'}
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3E2723]">{product.name}</h1>
            <p className="text-xs sm:text-sm text-[#5D4037] mt-2 leading-relaxed">
              {product.description}
            </p>

            {/* Pilihan Kemasan */}
            <div className="mt-5">
              <label className="block text-xs font-bold text-[#3E2723] mb-2">
                Pilih Kemasan / Varian:
              </label>
              <div className="grid grid-cols-1 gap-2">
                {activePackagings.map((pkg) => {
                  const isOutOfStock = pkg.sellableStock <= 0;
                  const isSelected = selectedPkg?._id === pkg._id;

                  return (
                    <button
                      key={pkg._id}
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleSelectPackage(pkg)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                        isOutOfStock
                          ? 'bg-[#EFE5D5]/50 border-[#E6D5B8] opacity-60 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#3E2723] text-[#FDFBF7] border-[#3E2723] cursor-pointer'
                          : 'bg-[#FDFBF7] text-[#3E2723] border-[#D7C4A3] hover:border-[#A65E3E] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Package className={`w-4 h-4 ${isSelected ? 'text-[#E6B87D]' : 'text-[#A65E3E]'}`} />
                        <div>
                          <span className="font-bold text-xs sm:text-sm block">{pkg.name}</span>
                          <span
                            className={`text-[11px] block ${
                              isOutOfStock
                                ? 'text-red-600 font-semibold'
                                : isSelected
                                ? 'text-[#EADBC8]'
                                : 'text-[#795548]'
                            }`}
                          >
                            {isOutOfStock ? 'Stok layak jual habis (0)' : `Sisa stok layak jual: ${pkg.sellableStock}`}
                          </span>
                        </div>
                      </div>

                      <span className={`font-extrabold text-xs sm:text-sm ${isSelected ? 'text-[#E6B87D]' : 'text-[#A65E3E]'}`}>
                        Rp {pkg.price.toLocaleString('id-ID')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Atur Jumlah & Tombol Tambah ke Keranjang */}
          {selectedPkg && selectedPkg.sellableStock > 0 && (
            <div className="mt-6 pt-4 border-t border-[#E6D5B8]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#3E2723]">Jumlah Pesan:</span>
                <div className="flex items-center gap-2 bg-[#FDFBF7] border border-[#D7C4A3] rounded-xl px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg bg-[#F5EFE6] font-bold text-[#3E2723] hover:bg-[#EADBC8] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-sm">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(selectedPkg.sellableStock, q + 1))}
                    className="w-7 h-7 rounded-lg bg-[#F5EFE6] font-bold text-[#3E2723] hover:bg-[#EADBC8] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-3 rounded-xl bg-[#A65E3E] hover:bg-[#8E4D31] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Tambah ke Keranjang • Rp {(selectedPkg.price * qty).toLocaleString('id-ID')}
              </button>

              {addedMessage && (
                <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> {addedMessage}
                  </span>
                  <button
                    onClick={() => navigate('/keranjang')}
                    className="underline font-bold shrink-0 cursor-pointer"
                  >
                    Lihat Keranjang
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;