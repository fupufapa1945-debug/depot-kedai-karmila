import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle, Clock, Phone } from 'lucide-react';
import { API_URL, getAuthHeaders } from '../api';

const CashierDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchTodayOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/today`, {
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
    fetchTodayOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    if (newStatus === 'Dibatalkan' && !window.confirm('Yakin membatalkan pesanan ini? Stok batch akan dikembalikan.')) {
      return;
    }

    setActionLoading(orderId);
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Gagal memperbarui status');
        return;
      }
      fetchTodayOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Baru': 'bg-amber-100 text-amber-800',
      'Disiapkan': 'bg-blue-100 text-blue-800',
      'Siap diambil': 'bg-emerald-100 text-emerald-800',
      'Diambil': 'bg-stone-200 text-stone-800',
      'Dibatalkan': 'bg-red-100 text-red-700'
    };
    return styles[status] || 'bg-gray-100';
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#3E2723]">Panel Kasir — Pesanan Hari Ini</h1>
          <p className="text-xs sm:text-sm text-[#795548]">
            Proses pesanan berurutan dan catat pembayaran tunai saat pesanan diambil
          </p>
        </div>

        <button
          onClick={fetchTodayOrders}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs font-semibold hover:bg-[#5D4037] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Pesanan
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-[#795548]">Memuat pesanan hari ini...</div>
      ) : orders.length === 0 ? (
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-8 text-center text-sm text-[#795548]">
          Belum ada pesanan masuk hari ini.
        </div>
      ) : (
        <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-195">
              <thead>
                <tr className="bg-[#EADBC8] text-[#3E2723] text-xs uppercase">
                  <th className="p-3.5 font-bold">Pelanggan & Kontak</th>
                  <th className="p-3.5 font-bold">Jam Ambil</th>
                  <th className="p-3.5 font-bold">Rincian Pesanan</th>
                  <th className="p-3.5 font-bold">Total Tunai</th>
                  <th className="p-3.5 font-bold">Status</th>
                  <th className="p-3.5 font-bold">Aksi Kasir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D5B8] text-xs sm:text-sm">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-[#FDFBF7]/60">
                    <td className="p-3.5 align-top">
                      <span className="font-bold text-[#3E2723] block">
                        {order.customer?.name || 'Pelanggan'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#795548] mt-0.5">
                        <Phone className="w-3 h-3" /> {order.phone}
                      </span>
                      {order.notes && (
                        <p className="mt-1 text-[11px] bg-[#FDFBF7] border border-[#D7C4A3] px-2 py-1 rounded text-[#5D4037]">
                          Catatan: {order.notes}
                        </p>
                      )}
                    </td>

                    <td className="p-3.5 align-top whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-bold text-[#A65E3E]">
                        <Clock className="w-3.5 h-3.5" /> {order.pickupTime}
                      </span>
                    </td>

                    <td className="p-3.5 align-top">
                      <ul className="space-y-1 text-xs">
                        {order.items.map((item, i) => (
                          <li key={i}>
                            <strong>{item.qty}x</strong> {item.productName} ({item.packagingName})
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="p-3.5 align-top font-extrabold text-[#3E2723] whitespace-nowrap">
                      Rp {order.totalAmount.toLocaleString('id-ID')}
                      {order.status === 'Diambil' && (
                        <span className="block text-[11px] font-semibold text-emerald-700">
                          Lunas Tunai
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 align-top whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </td>

                    <td className="p-3.5 align-top whitespace-nowrap">
                      <div className="flex flex-wrap gap-1.5">
                        {order.status === 'Baru' && (
                          <>
                            <button
                              disabled={actionLoading === order._id}
                              onClick={() => handleUpdateStatus(order._id, 'Disiapkan')}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Siapkan
                            </button>
                            <button
                              disabled={actionLoading === order._id}
                              onClick={() => handleUpdateStatus(order._id, 'Dibatalkan')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Batal
                            </button>
                          </>
                        )}

                        {order.status === 'Disiapkan' && (
                          <button
                            disabled={actionLoading === order._id}
                            onClick={() => handleUpdateStatus(order._id, 'Siap diambil')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Tandai Siap Diambil
                          </button>
                        )}

                        {order.status === 'Siap diambil' && (
                          <button
                            disabled={actionLoading === order._id}
                            onClick={() => handleUpdateStatus(order._id, 'Diambil')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3E2723] hover:bg-[#5D4037] text-[#FDFBF7] text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5 text-[#E6B87D]" /> Serahkan & Terima Tunai
                          </button>
                        )}

                        {(order.status === 'Diambil' || order.status === 'Dibatalkan') && (
                          <span className="text-xs text-[#8D6E63] italic">Selesai</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierDashboard;