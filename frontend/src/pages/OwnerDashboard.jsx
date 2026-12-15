import { useState, useEffect } from 'react';
import {
  TrendingUp, ShoppingBag, CheckCircle2, Layers, Plus, Trash2, Edit2,
  Clock, Users, UserPlus, Power, PackagePlus
} from 'lucide-react';
import { API_URL, getAuthHeaders, getImageUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const OwnerDashboard = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('ringkasan');

  // State Data Utama
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({ openTime: '08:00', closeTime: '21:00', orderDeadline: '20:00' });

  // State Form Kategori
  const [catName, setCatName] = useState('');
  const [editCatId, setEditCatId] = useState(null);

  // State Form Produk
  const [editProdId, setEditProdId] = useState(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodActive, setProdActive] = useState(true);
  const [prodImage, setProdImage] = useState(null);
  const [packagings, setPackagings] = useState([{ name: 'Botol 250 ml', price: 8000, isActive: true }]);

  // State Form Batch
  const [batchProdId, setBatchProdId] = useState('');
  const [batchPkgId, setBatchPkgId] = useState('');
  const [productionDate, setProductionDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [initialQty, setInitialQty] = useState('');

  // State Form Akun Kasir Baru
  const [kasirName, setKasirName] = useState('');
  const [kasirEmail, setKasirEmail] = useState('');
  const [kasirPassword, setKasirPassword] = useState('');

  const fetchAllData = async () => {
    try {
      const [sumRes, catRes, prodRes, batchRes, userRes, setRes] = await Promise.all([
        fetch(`${API_URL}/orders/summary/today`, { headers: getAuthHeaders() }),
        fetch(`${API_URL}/categories`),
        fetch(`${API_URL}/products?includeInactive=true`),
        fetch(`${API_URL}/batches`, { headers: getAuthHeaders() }),
        fetch(`${API_URL}/auth/users`, { headers: getAuthHeaders() }),
        fetch(`${API_URL}/settings`)
      ]);

      if (sumRes.ok) setSummary(await sumRes.json());
      if (catRes.ok) setCategories(await catRes.json());
      if (prodRes.ok) setProducts(await prodRes.json());
      if (batchRes.ok) setBatches(await batchRes.json());
      if (userRes.ok) setUsers(await userRes.json());
      if (setRes.ok) setSettings(await setRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // === HANDLER JENIS PRODUK ===
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const url = editCatId ? `${API_URL}/categories/${editCatId}` : `${API_URL}/categories`;
    const method = editCatId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify({ name: catName })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    setCatName('');
    setEditCatId(null);
    fetchAllData();
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Hapus jenis produk ini?')) return;
    const res = await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);
    fetchAllData();
  };

  // === HANDLER PRODUK & KEMASAN ===
  const resetProductForm = () => {
    setEditProdId(null);
    setProdName('');
    setProdCategory('');
    setProdDesc('');
    setProdActive(true);
    setProdImage(null);
    setPackagings([{ name: 'Botol 250 ml', price: 8000, isActive: true }]);
  };

  const handleEditProductClick = (prod) => {
    setEditProdId(prod._id);
    setProdName(prod.name);
    setProdCategory(prod.category?._id || '');
    setProdDesc(prod.description);
    setProdActive(prod.isActive);
    setProdImage(null);
    setPackagings(prod.packagings.map((p) => ({
      _id: p._id,
      name: p.name,
      price: p.price,
      isActive: p.isActive
    })));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', prodName);
    formData.append('category', prodCategory);
    formData.append('description', prodDesc);
    formData.append('isActive', prodActive);
    formData.append('packagings', JSON.stringify(packagings));
    if (prodImage) {
      formData.append('image', prodImage);
    }

    const url = editProdId ? `${API_URL}/products/${editProdId}` : `${API_URL}/products`;
    const method = editProdId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(true),
      body: formData
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    resetProductForm();
    fetchAllData();
    alert(editProdId ? 'Produk diperbarui!' : 'Produk baru ditambahkan!');
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Hapus produk ini permanen?')) return;
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);
    fetchAllData();
  };

  // === HANDLER BATCH STOK ===
  const handleCreateBatch = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/batches`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        productId: batchProdId,
        packagingId: batchPkgId,
        productionDate,
        expiryDate,
        initialQty: Number(initialQty)
      })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    setInitialQty('');
    fetchAllData();
    alert('Stok batch baru berhasil dicatat!');
  };

  // === HANDLER JAM OPERASIONAL ===
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/settings`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settings)
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);
    alert('Jam operasional berhasil disimpan!');
    fetchAllData();
  };

  // === HANDLER AKUN KASIR & AKTIVASI ===
  const handleCreateKasir = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/kasir`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name: kasirName, email: kasirEmail, password: kasirPassword })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    setKasirName('');
    setKasirEmail('');
    setKasirPassword('');
    fetchAllData();
    alert('Akun kasir berhasil dibuat!');
  };

  const handleToggleUserActive = async (userId) => {
    const res = await fetch(`${API_URL}/auth/users/${userId}/toggle-active`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);
    fetchAllData();
  };

  const selectedBatchProduct = products.find((p) => p._id === batchProdId);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#3E2723]">Panel Pemilik Depot</h1>
        <p className="text-xs sm:text-sm text-[#795548]">
          Kelola operasional Depot Kedai Karmila, stok batch FEFO, jam operasional, dan akun staf
        </p>
      </div>

      {/* Menu Navigasi Tab Pemilik */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-[#E6D5B8]">
        {[
          { id: 'ringkasan', label: 'Ringkasan Hari Ini' },
          { id: 'produk', label: 'Jenis & Produk' },
          { id: 'batch', label: 'Stok Batch (FEFO)' },
          { id: 'jam', label: 'Jam Operasional' },
          { id: 'akun', label: 'Akun Kasir & Pelanggan' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#3E2723] text-[#FDFBF7]'
                : 'bg-[#F5EFE6] text-[#5D4037] hover:bg-[#EADBC8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: RINGKASAN HARI INI ================= */}
      {activeTab === 'ringkasan' && summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <div className="flex items-center justify-between text-[#795548] mb-2">
              <span className="text-xs font-bold">Pesanan Aktif Hari Ini</span>
              <ShoppingBag className="w-5 h-5 text-[#A65E3E]" />
            </div>
            <span className="text-2xl font-extrabold text-[#3E2723]">{summary.activeOrdersCount}</span>
            <span className="text-[11px] text-[#8D6E63] block mt-1">Selain pesanan dibatalkan</span>
          </div>

          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <div className="flex items-center justify-between text-[#795548] mb-2">
              <span className="text-xs font-bold">Pesanan Diambil</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            </div>
            <span className="text-2xl font-extrabold text-[#3E2723]">{summary.completedOrdersCount}</span>
            <span className="text-[11px] text-[#8D6E63] block mt-1">Transaksi selesai tunai</span>
          </div>

          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <div className="flex items-center justify-between text-[#795548] mb-2">
              <span className="text-xs font-bold">Omzet Hari Ini</span>
              <TrendingUp className="w-5 h-5 text-[#A65E3E]" />
            </div>
            <span className="text-2xl font-extrabold text-[#A65E3E]">
              Rp {summary.totalRevenue.toLocaleString('id-ID')}
            </span>
            <span className="text-[11px] text-[#8D6E63] block mt-1">Dari pesanan berstatus Diambil</span>
          </div>

          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <div className="flex items-center justify-between text-[#795548] mb-2">
              <span className="text-xs font-bold">Batch Layak Jual</span>
              <Layers className="w-5 h-5 text-[#3E2723]" />
            </div>
            <span className="text-2xl font-extrabold text-[#3E2723]">{summary.sellableBatchesCount}</span>
            <span className="text-[11px] text-[#8D6E63] block mt-1">Belum kedaluwarsa & sisa &gt; 0</span>
          </div>
        </div>
      )}

      {/* ================= TAB 2: JENIS & PRODUK ================= */}
      {activeTab === 'produk' && (
        <div className="space-y-8">
          {/* Manajemen Jenis Produk */}
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <h2 className="font-bold text-base text-[#3E2723] mb-3">1. Kelola Jenis Produk</h2>
            <form onSubmit={handleSaveCategory} className="flex flex-wrap gap-2 mb-4">
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Nama jenis (misal: Susu Murni, Yogurt)"
                className="flex-1 min-w-50 px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs font-bold cursor-pointer"
              >
                {editCatId ? 'Simpan Perubahan' : 'Tambah Jenis'}
              </button>
              {editCatId && (
                <button
                  type="button"
                  onClick={() => { setEditCatId(null); setCatName(''); }}
                  className="px-3 py-2 rounded-xl bg-[#EADBC8] text-[#3E2723] text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
              )}
            </form>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="inline-flex items-center gap-2 bg-[#FDFBF7] border border-[#D7C4A3] px-3 py-1.5 rounded-xl text-xs"
                >
                  <span className="font-semibold text-[#3E2723]">{cat.name}</span>
                  <button
                    onClick={() => { setEditCatId(cat._id); setCatName(cat.name); }}
                    className="text-blue-700 hover:underline cursor-pointer"
                    title="Ubah"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat._id)}
                    className="text-red-600 hover:underline cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Form Tambah / Edit Produk */}
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <h2 className="font-bold text-base text-[#3E2723] mb-3">
              2. {editProdId ? 'Edit Produk & Kemasan' : 'Tambah Produk Baru'}
            </h2>
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3E2723] mb-1">Nama Produk *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3E2723] mb-1">Jenis Produk *</label>
                  <select
                    required
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs sm:text-sm"
                  >
                    <option value="">-- Pilih Jenis --</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3E2723] mb-1">Deskripsi Produk *</label>
                <textarea
                  rows={2}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-bold text-[#3E2723] mb-1">
                    Gambar Produk (JPG/PNG/WebP max 2MB) {editProdId ? '(Opsional jika tidak ganti)' : '*'}
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required={!editProdId}
                    onChange={(e) => setProdImage(e.target.files[0])}
                    className="w-full text-xs text-[#5D4037] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#3E2723] file:text-white file:text-xs"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#3E2723] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodActive}
                    onChange={(e) => setProdActive(e.target.checked)}
                    className="w-4 h-4 accent-[#3E2723]"
                  />
                  Produk Aktif (Tampil di Katalog)
                </label>
              </div>

              {/* Daftar Kemasan Produk */}
              <div className="bg-[#FDFBF7] border border-[#D7C4A3] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#3E2723]">Daftar Kemasan & Harga</span>
                  <button
                    type="button"
                    onClick={() => setPackagings([...packagings, { name: '', price: 0, isActive: true }])}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#A65E3E] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Kemasan
                  </button>
                </div>

                <div className="space-y-2">
                  {packagings.map((pkg, idx) => (
                    <div key={idx} className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Nama kemasan (misal: Botol 1 L)"
                        value={pkg.name}
                        onChange={(e) => {
                          const updated = [...packagings];
                          updated[idx].name = e.target.value;
                          setPackagings(updated);
                        }}
                        className="flex-1 min-w-35px-2.5 py-1.5 rounded-lg border border-[#D7C4A3] text-xs"
                      />
                      <input
                        type="number"
                        required
                        min={1}
                        placeholder="Harga (Rp)"
                        value={pkg.price}
                        onChange={(e) => {
                          const updated = [...packagings];
                          updated[idx].price = Number(e.target.value);
                          setPackagings(updated);
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#D7C4A3] text-xs"
                      />
                      <label className="inline-flex items-center gap-1 text-xs">
                        <input
                          type="checkbox"
                          checked={pkg.isActive}
                          onChange={(e) => {
                            const updated = [...packagings];
                            updated[idx].isActive = e.target.checked;
                            setPackagings(updated);
                          }}
                        />
                        Aktif
                      </label>
                      {packagings.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPackagings(packagings.filter((_, i) => i !== idx))}
                          className="text-red-600 p-1 cursor-pointer"
                          title="Hapus kemasan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs font-bold cursor-pointer"
                >
                  {editProdId ? 'Simpan Perubahan Produk' : 'Simpan Produk'}
                </button>
                {editProdId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-4 py-2.5 rounded-xl bg-[#EADBC8] text-[#3E2723] text-xs font-bold cursor-pointer"
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Tabel Daftar Produk */}
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-170">
                <thead>
                  <tr className="bg-[#EADBC8] text-[#3E2723] text-xs uppercase">
                    <th className="p-3.5">Produk</th>
                    <th className="p-3.5">Jenis</th>
                    <th className="p-3.5">Kemasan & Stok Layak</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D5B8] text-xs">
                  {products.map((prod) => (
                    <tr key={prod._id}>
                      <td className="p-3.5 flex items-center gap-3">
                        <img
                          src={getImageUrl(prod.image)}
                          alt={prod.name}
                          className="w-12 h-12 rounded-lg object-cover bg-[#EADBC8]"
                        />
                        <span className="font-bold text-[#3E2723]">{prod.name}</span>
                      </td>
                      <td className="p-3.5">{prod.category?.name}</td>
                      <td className="p-3.5">
                        <ul className="space-y-1">
                          {prod.packagings.map((p) => (
                            <li key={p._id}>
                              {p.name} — Rp {p.price.toLocaleString('id-ID')}{' '}
                              <span className="text-[#8D6E63]">(Stok: {p.sellableStock ?? 0})</span>
                              {!p.isActive && <span className="ml-1 text-red-600 font-bold">[Nonaktif]</span>}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${prod.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                          {prod.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap space-x-2">
                        <button
                          onClick={() => handleEditProductClick(prod)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: STOK BATCH (FEFO) ================= */}
      {activeTab === 'batch' && (
        <div className="space-y-6">
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <h2 className="font-bold text-base text-[#3E2723] mb-3 flex items-center gap-2">
              <PackagePlus className="w-5 h-5 text-[#A65E3E]" /> Tambah Stok Batch Baru
            </h2>
            <form onSubmit={handleCreateBatch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-[#3E2723] mb-1">Produk</label>
                <select
                  required
                  value={batchProdId}
                  onChange={(e) => { setBatchProdId(e.target.value); setBatchPkgId(''); }}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
                >
                  <option value="">-- Pilih Produk --</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3E2723] mb-1">Kemasan</label>
                <select
                  required
                  value={batchPkgId}
                  onChange={(e) => setBatchPkgId(e.target.value)}
                  disabled={!selectedBatchProduct}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
                >
                  <option value="">-- Pilih Kemasan --</option>
                  {selectedBatchProduct?.packagings.map((pkg) => (
                    <option key={pkg._id} value={pkg._id}>{pkg.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3E2723] mb-1">Tgl Produksi</label>
                <input
                  type="date"
                  required
                  value={productionDate}
                  onChange={(e) => setProductionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3E2723] mb-1">Tgl Kedaluwarsa</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
                />
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-[#3E2723] mb-1">Jumlah Awal</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={initialQty}
                    onChange={(e) => setInitialQty(e.target.value)}
                    placeholder="Qty"
                    className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs font-bold self-end cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>

          {/* Tabel Daftar Batch */}
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-175">
                <thead>
                  <tr className="bg-[#EADBC8] text-[#3E2723] text-xs uppercase">
                    <th className="p-3.5">Produk & Kemasan</th>
                    <th className="p-3.5">Tgl Produksi</th>
                    <th className="p-3.5">Tgl Kedaluwarsa</th>
                    <th className="p-3.5">Jumlah Awal</th>
                    <th className="p-3.5">Sisa Stok</th>
                    <th className="p-3.5">Status Batch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D5B8] text-xs">
                  {batches.map((b) => (
                    <tr key={b._id}>
                      <td className="p-3.5 font-bold text-[#3E2723]">
                        {b.product?.name} — <span className="text-[#A65E3E]">{b.packagingName}</span>
                      </td>
                      <td className="p-3.5">{new Date(b.productionDate).toLocaleDateString('id-ID')}</td>
                      <td className="p-3.5 font-semibold">{new Date(b.expiryDate).toLocaleDateString('id-ID')}</td>
                      <td className="p-3.5">{b.initialQty}</td>
                      <td className="p-3.5 font-extrabold text-sm text-[#3E2723]">{b.remainingQty}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold ${
                            b.isExpired
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {b.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: JAM OPERASIONAL ================= */}
      {activeTab === 'jam' && (
        <div className="max-w-lg bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-6">
          <h2 className="font-bold text-base text-[#3E2723] mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#A65E3E]" /> Pengaturan Jam Operasional Depot
          </h2>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">Jam Buka Depot</label>
              <input
                type="time"
                required
                value={settings.openTime}
                onChange={(e) => setSettings({ ...settings, openTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">Jam Tutup Depot</label>
              <input
                type="time"
                required
                value={settings.closeTime}
                onChange={(e) => setSettings({ ...settings, closeTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3E2723] mb-1">
                Batas Akhir Pemesanan (Harus sebelum atau pada jam tutup)
              </label>
              <input
                type="time"
                required
                value={settings.orderDeadline}
                onChange={(e) => setSettings({ ...settings, orderDeadline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Simpan Pengaturan Jam
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 5: AKUN KASIR & PELANGGAN ================= */}
      {activeTab === 'akun' && (
        <div className="space-y-6">
          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-5">
            <h2 className="font-bold text-base text-[#3E2723] mb-3 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#A65E3E]" /> Buat Akun Kasir Baru
            </h2>
            <form onSubmit={handleCreateKasir} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Kasir"
                value={kasirName}
                onChange={(e) => setKasirName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
              />
              <input
                type="email"
                required
                placeholder="Email Kasir"
                value={kasirEmail}
                onChange={(e) => setKasirEmail(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Kata Sandi (min 6)"
                value={kasirPassword}
                onChange={(e) => setKasirPassword(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#3E2723] text-[#FDFBF7] text-xs font-bold cursor-pointer"
              >
                Buat Akun Kasir
              </button>
            </form>
          </div>

          <div className="bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-[#E6D5B8] flex items-center gap-2 font-bold text-sm text-[#3E2723]">
              <Users className="w-4 h-4 text-[#A65E3E]" /> Daftar Seluruh Akun Pengguna
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-150">
                <thead>
                  <tr className="bg-[#EADBC8] text-[#3E2723] text-xs uppercase">
                    <th className="p-3.5">Nama</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Peran</th>
                    <th className="p-3.5">Status Akun</th>
                    <th className="p-3.5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D5B8] text-xs">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="p-3.5 font-bold text-[#3E2723]">{u.name}</td>
                      <td className="p-3.5">{u.email}</td>
                      <td className="p-3.5 uppercase font-bold text-[#A65E3E]">{u.role}</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                          {u.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {u._id !== currentUser?._id ? (
                          <button
                            onClick={() => handleToggleUserActive(u._id)}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold text-white cursor-pointer ${
                              u.isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        ) : (
                          <span className="text-[#8D6E63] italic">Akun Anda</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;