import { useState, useEffect } from 'react';
import { Clock, Phone, FileText, RefreshCw } from 'lucide-react';
import { API_URL, getAuthHeaders } from '../api';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/my-orders`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      'Baru': 'bg-amber-100 text-amber-800 border-amber-200',
      'Disiapkan': 'bg-blue-100 text-blue-800 border-blue-200',
      'Siap diambil': 'bg-emerald-100 text-emerald-800 border-emerald-200',
      'Diambil': 'bg-stone-200 text-stone-800 border-stone-300',
      'Dibatalkan': 'bg-red-100 text-red-700 border-red-200'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#3E2723]">Pesanan Saya</h1>
          <p className="text-xs text-[#795548]">Pantau status pesanan Anda untuk diambil di depot</p>
        </div>
        <button
          onClick={fetchOrders}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5EFE6] border border-[#E6D5B8] text-xs font-semibold text-[#3E2723] hover:bg-[#EADBC8] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-[#795548]">Memuat riwayat pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-8 text-center text-sm text-[#795548]">
          Anda belum memiliki riwayat pesanan.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6D5B8]">
                <div>
                  <span className="text-[11px] text-[#8D6E63] block">
                    {new Date(order.createdAt).toLocaleString('id-ID')}
                  </span>
                  <span className="font-bold text-xs text-[#3E2723]">
                    ID: #{order._id.slice(-6).toUpperCase()}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(order.status)}`}>
                  {order.status}
                </span>
              </div>

              <div className="py-3 space-y-1.5">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs sm:text-sm text-[#3E2723]">
                    <span>
                      <strong>{item.qty}x</strong> {item.productName} ({item.packagingName})
                    </span>
                    <span className="font-semibold">Rp {item.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E6D5B8] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-3 text-[#5D4037]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#A65E3E]" /> Ambil: <strong>{order.pickupTime}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#A65E3E]" /> {order.phone}
                  </span>
                  {order.notes && (
                    <span className="inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#A65E3E]" /> "{order.notes}"
                    </span>
                  )}
                </div>

                <div className="font-extrabold text-sm text-[#A65E3E]">
                  Total Tunai: Rp {order.totalAmount.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;