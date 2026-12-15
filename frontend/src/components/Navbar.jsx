import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Milk, LogOut, User, ClipboardList, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#F5EFE6]/95 backdrop-blur border-b border-[#E6D5B8] shadow-xs">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Logo & Nama Depot */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#3E2723] text-[#FDFBF7] flex items-center justify-center">
            <Milk className="w-5 h-5 text-[#E6B87D]" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-sm sm:text-base text-[#3E2723] block">
              Kedai Karmila
            </span>
            <span className="text-[10px] sm:text-xs text-[#8D6E63] block">
              Depot Susu Segar
            </span>
          </div>
        </Link>

        {/* Menu Kanan */}
        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm">
          {/* Menu khusus Pelanggan atau Pengunjung Umum */}
          {(!user || user.role === 'pelanggan') && (
            <>
              <Link
                to="/"
                className="text-[#5D4037] hover:text-[#3E2723] font-medium hidden xs:inline"
              >
                Katalog
              </Link>

              {user?.role === 'pelanggan' && (
                <Link
                  to="/pesanan-saya"
                  className="flex items-center gap-1 text-[#5D4037] hover:text-[#3E2723] font-medium"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span className="hidden sm:inline">Pesanan</span>
                </Link>
              )}

              <Link
                to="/keranjang"
                className="relative flex items-center gap-1.5 bg-[#EFE5D5] hover:bg-[#E6D5B8] text-[#3E2723] px-3 py-1.5 rounded-full font-semibold transition"
              >
                <ShoppingBag className="w-4 h-4 text-[#A65E3E]" />
                <span className="hidden sm:inline">Keranjang</span>
                {totalItems > 0 && (
                  <span className="bg-[#A65E3E] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
            </>
          )}

          {/* Menu khusus Kasir */}
          {user?.role === 'kasir' && (
            <Link
              to="/kasir"
              className="flex items-center gap-1.5 bg-[#3E2723] text-[#FDFBF7] px-3 py-1.5 rounded-lg font-medium"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Panel Kasir</span>
            </Link>
          )}

          {/* Menu khusus Pemilik */}
          {user?.role === 'pemilik' && (
            <Link
              to="/pemilik"
              className="flex items-center gap-1.5 bg-[#3E2723] text-[#FDFBF7] px-3 py-1.5 rounded-lg font-medium"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Panel Pemilik</span>
            </Link>
          )}

          {/* Status Login / Tombol Masuk & Keluar */}
          {user ? (
            <div className="flex items-center gap-2 border-l border-[#D7C4A3] pl-2 sm:pl-3">
              <div className="hidden md:flex flex-col text-right leading-tight">
                <span className="font-semibold text-[#3E2723] text-xs">{user.name}</span>
                <span className="text-[11px] uppercase tracking-wider text-[#A65E3E] font-bold">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="flex items-center gap-1 text-[#8D6E63] hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline text-xs font-medium">Keluar</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 bg-[#3E2723] hover:bg-[#5D4037] text-[#FDFBF7] px-3.5 py-1.5 rounded-full font-medium transition"
            >
              <User className="w-4 h-4" />
              <span>Masuk</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;