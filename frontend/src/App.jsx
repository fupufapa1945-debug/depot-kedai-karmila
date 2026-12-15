import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import MyOrdersPage from './pages/MyOrdersPage';
import CashierDashboard from './pages/CashierDashboard';
import OwnerDashboard from './pages/OwnerDashboard';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Halaman Publik & Pelanggan */}
                <Route path="/" element={<CatalogPage />} />
                <Route path="/produk/:id" element={<ProductDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/keranjang" element={<CartPage />} />

                {/* Halaman Khusus Pelanggan Login */}
                <Route
                  path="/pesanan-saya"
                  element={
                    <ProtectedRoute allowedRoles={['pelanggan']}>
                      <MyOrdersPage />
                    </ProtectedRoute>
                  }
                />

                {/* Halaman Khusus Kasir */}
                <Route
                  path="/kasir"
                  element={
                    <ProtectedRoute allowedRoles={['kasir']}>
                      <CashierDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Halaman Khusus Pemilik */}
                <Route
                  path="/pemilik"
                  element={
                    <ProtectedRoute allowedRoles={['pemilik']}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;