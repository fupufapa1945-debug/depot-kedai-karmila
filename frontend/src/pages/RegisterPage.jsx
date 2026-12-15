import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Milk, AlertCircle } from 'lucide-react';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal mendaftar');
      }

      login(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-[#F5EFE6] border border-[#E6D5B8] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#3E2723] text-[#E6B87D] flex items-center justify-center mb-3">
            <Milk className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#3E2723]">Daftar Pelanggan</h1>
          <p className="text-xs sm:text-sm text-[#795548] mt-1">
            Buat akun untuk memesan susu segar ambil di tempat
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5D4037] mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm focus:outline-none focus:border-[#A65E3E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5D4037] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contoh@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm focus:outline-none focus:border-[#A65E3E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5D4037] mb-1">
              Kata Sandi (minimal 6 karakter)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Buat kata sandi"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#D7C4A3] text-sm focus:outline-none focus:border-[#A65E3E]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#3E2723] hover:bg-[#5D4037] text-[#FDFBF7] font-semibold text-sm transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-[#795548] mt-6">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-bold text-[#A65E3E] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;