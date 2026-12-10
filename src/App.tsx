import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider, useCart } from './context/CartContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { ReviewsProvider } from './context/ReviewsContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { Features } from './components/Features';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { ProductGrid } from './components/ProductGrid';
import { CartSidebar } from './components/CartSidebar';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Toast } from './components/Toast';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminProductForm } from './pages/admin/AdminProductForm';
import { AdminReviews } from './pages/admin/AdminReviews';
import './App.css';

function StoreFront() {
  const { toast, hideToast } = useCart();
  return (
    <div className="app-container">
      <Header />
      <HeroBanner />
      <main className="main-content">
        <Features />
        <ProductGrid />
        <HowItWorks />
        <Footer />
      </main>
      <CartSidebar />
      <WhatsAppButton />
      <Toast message={toast.message} visible={toast.visible} onHide={hideToast} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <CartProvider>
          <ReviewsProvider>
            <Routes>
              {/* Storefront */}
              <Route path="/" element={<StoreFront />} />
              <Route path="/produto/:id" element={<ProductDetailPage />} />

              {/* Admin */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="produtos" element={<AdminProducts />} />
                <Route path="produtos/novo" element={<AdminProductForm />} />
                <Route path="produtos/:id" element={<AdminProductForm />} />
                <Route path="avaliacoes" element={<AdminReviews />} />
              </Route>
            </Routes>
          </ReviewsProvider>
        </CartProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
