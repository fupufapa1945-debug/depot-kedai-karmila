import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Clock, AlertCircle, Banknote, ArrowLeft } from 'lucide-react';
import { API_URL, getAuthHeaders, getImageUrl } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [settings, setSettings] = useState(null);
  const [pickupTime, setPickupTime] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/settings`)
      .then((res) => res.json())
      .then((data) => setSettings(data))
      .catch((err) => console.error(err));
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'pelanggan') {
      setError('Hanya akun Pelanggan yang dapat melakukan pemesanan.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item.productId ?? item.product?._id,
          packagingId: item.packagingId ?? item.packaging?._id,
          qty: Number(item.qty ?? item.quantity ?? 1)
        })),
        pickupTime,
        phone,
        notes
      };

      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Checkout gagal');
      }

      clearCart();
      navigate('/pesanan-saya');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-8">
          <ShoppingBag className="w-12 h-12 text-[#A65E3E] mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#3E2723]">Keranjang Belanja Kosong</h2>
          <p className="text-xs sm:text-sm text-[#795548] mt-1 mb-5">
            Belum ada produk susu atau yogurt di keranjang Anda.
          </p>
          <Link
            to="/"
            className="inline-block bg-[#3E2723] text-[#FDFBF7] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold"
          >
            Lihat Katalog Produk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5D4037] hover:text-[#3E2723] mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Lanjut Pilih Produk
      </Link>

      <h1 className="text-xl sm:text-2xl font-extrabold text-[#3E2723] mb-5">
        Keranjang & Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daftar Item Keranjang */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item, idx) => {
            const itemPrice = Number(item.price ?? item.packaging?.price ?? 0);
            const itemQty = Number(item.qty ?? item.quantity ?? 1);
            const prodId = item.productId ?? item.product?._id;
            const pkgId = item.packagingId ?? item.packaging?._id;
            const prodName = item.productName ?? item.product?.name ?? 'Produk';
            const pkgName = item.packagingName ?? item.packaging?.name ?? '';
            const prodImg = item.image ?? item.product?.image ?? '';

            return (
              <div
                key={`${prodId}-${pkgId}-${idx}`}
                className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-3.5 sm:p-4 flex gap-3.5 items-center"
              >
                <img
                  src={getImageUrl(prodImg)}
                  alt={prodName}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-[#EADBC8] shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-[#3E2723] truncate">
                    {prodName}
                  </h3>
                  <span className="text-xs text-[#795548] block">{pkgName}</span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#A65E3E] mt-1 block">
                    Rp {itemPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => removeFromCart(prodId, pkgId)}
                    className="text-[#8D6E63] hover:text-red-600 p-1 cursor-pointer"
                    title="Hapus item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5 bg-[#FDFBF7] border border-[#D7C4A3] rounded-lg px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(prodId, pkgId, itemQty - 1)}
                      className="w-6 h-6 font-bold text-xs text-[#3E2723] hover:bg-[#EADBC8] rounded cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{itemQty}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(prodId, pkgId, itemQty + 1)}
                      className="w-6 h-6 font-bold text-xs text-[#3E2723] hover:bg-[#EADBC8] rounded cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Form Checkout */}
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5 h-fit">
          <h2 className="font-bold text-base text-[#3E2723] mb-3">Detail Pengambilan</h2>

          {settings && (
            <div className="mb-4 p-3 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs text-[#5D4037] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#3E2723]">
                <Clock className="w-3.5 h-3.5 text-[#A65E3E]" />
                Jam Ambil Hari Ini: {settings.openTime} - {settings.closeTime}
              </div>
              <div>Batas akhir pemesanan: <strong>{settings.orderDeadline}</strong></div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleCheckout} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">
                Jam Pengambilan Hari Ini *
              </label>
              <input
                type="time"
                required
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm focus:outline-none focus:border-[#A65E3E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">
                Nomor HP / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm focus:outline-none focus:border-[#A65E3E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">
                Catatan Opsional
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Es batu sedikit, ambil sepulang kerja..."
                className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs focus:outline-none focus:border-[#A65E3E]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#EADBC8]/60 border border-[#D7C4A3] text-xs text-[#3E2723] flex items-start gap-2">
              <Banknote className="w-4 h-4 text-[#A65E3E] shrink-0 mt-0.5" />
              <span>
                <strong>Pembayaran Tunai di Depot:</strong> Tidak ada biaya ongkir. Bayar tunai sesuai total saat pesanan diambil.
              </span>
            </div>

            <div className="pt-3 border-t border-[#D7C4A3] flex items-center justify-between">
              <span className="text-xs font-bold text-[#5D4037]">Total Pembayaran</span>
              <span className="text-lg font-extrabold text-[#A65E3E]">
                Rp {(totalPrice || 0).toLocaleString('id-ID')}
              </span>
            </div>

            {user ? (
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#3E2723] hover:bg-[#5D4037] text-[#FDFBF7] font-bold text-xs sm:text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Memproses Pesanan...' : 'Buat Pesanan Sekarang'}
              </button>
            ) : (
              <Link
                to="/login"
                className="block text-center w-full py-3 rounded-xl bg-[#A65E3E] text-white font-bold text-xs sm:text-sm"
              >
                Masuk untuk Melanjutkan Checkout
              </Link>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default CartPage;