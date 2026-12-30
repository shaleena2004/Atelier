import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { UIProvider } from './context/UIContext';
import { CustomerRoute, AdminRoute } from './components/common/ProtectedRoute';
import LoadingState from './components/common/LoadingState';

import StorefrontLayout from './layouts/StorefrontLayout';
import Home from './pages/shop/Home';
import Shop from './pages/shop/Shop';
import Collections from './pages/shop/Collections';
import CollectionDetails from './pages/shop/CollectionDetails';
import ProductDetails from './pages/shop/ProductDetails';
import Cart from './pages/shop/Cart';
import Checkout from './pages/shop/Checkout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Account from './pages/account/Account';
import MyOrders from './pages/account/MyOrders';
import OrderDetails from './pages/account/OrderDetails';
import Wishlist from './pages/account/Wishlist';

import About from './pages/info/About';
import Contact from './pages/info/Contact';
import {
  FAQ,
  SizeGuide,
  ShippingReturns,
  PrivacyPolicy,
  Terms,
} from './pages/info/StaticInfoPages';

const AdminLayout = lazy(() => import('./admin/components/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'));
const AdminProducts = lazy(() => import('./admin/pages/AdminProducts'));
const AdminProductForm = lazy(() => import('./admin/pages/AdminProductForm'));
const AdminCategories = lazy(() => import('./admin/pages/AdminCategories'));
const AdminSeasons = lazy(() => import('./admin/pages/AdminSeasons'));
const AdminOrders = lazy(() => import('./admin/pages/AdminOrders'));
const AdminInventory = lazy(() => import('./admin/pages/AdminInventory'));
const AdminCustomers = lazy(() => import('./admin/pages/AdminCustomers'));
const AdminCoupons = lazy(() => import('./admin/pages/AdminCoupons'));
const AdminNewsletter = lazy(() => import('./admin/pages/AdminNewsletter'));
const AdminSettings = lazy(() => import('./admin/pages/AdminSettings'));
const AdminReports = lazy(() => import('./admin/pages/AdminReports'));

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <UIProvider>
              <BrowserRouter>
                <Suspense fallback={<LoadingState fullPage />}>
                  <Routes>
                    {/* Storefront Routes */}
                    <Route element={<StorefrontLayout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/new-arrivals" element={<Shop isNewArrivalOnly />} />
                      <Route path="/collections" element={<Collections />} />
                      <Route path="/collections/:slug" element={<CollectionDetails />} />
                      <Route path="/product/:slug" element={<ProductDetails />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />

                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />

                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/faq" element={<FAQ />} />
                      <Route path="/size-guide" element={<SizeGuide />} />
                      <Route path="/shipping-returns" element={<ShippingReturns />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="/terms" element={<Terms />} />

                      {/* Protected Customer Account Routes */}
                      <Route
                        path="/account"
                        element={
                          <CustomerRoute>
                            <Account />
                          </CustomerRoute>
                        }
                      />
                      <Route
                        path="/account/orders"
                        element={
                          <CustomerRoute>
                            <MyOrders />
                          </CustomerRoute>
                        }
                      />
                      <Route
                        path="/account/orders/:id"
                        element={
                          <CustomerRoute>
                            <OrderDetails />
                          </CustomerRoute>
                        }
                      />
                      <Route
                        path="/wishlist"
                        element={
                          <CustomerRoute>
                            <Wishlist />
                          </CustomerRoute>
                        }
                      />
                    </Route>

                    {/* Separate Admin Portal */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route
                      path="/admin"
                      element={
                        <AdminRoute>
                          <AdminLayout />
                        </AdminRoute>
                      }
                    >
                      <Route index element={<Navigate to="/admin/dashboard" replace />} />
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="products" element={<AdminProducts />} />
                      <Route path="products/new" element={<AdminProductForm />} />
                      <Route path="products/:id/edit" element={<AdminProductForm />} />
                      <Route path="categories" element={<AdminCategories />} />
                      <Route path="seasons" element={<AdminSeasons />} />
                      <Route path="orders" element={<AdminOrders />} />
                      <Route path="inventory" element={<AdminInventory />} />
                      <Route path="customers" element={<AdminCustomers />} />
                      <Route path="coupons" element={<AdminCoupons />} />
                      <Route path="newsletter" element={<AdminNewsletter />} />
                      <Route path="settings" element={<AdminSettings />} />
                      <Route path="reports" element={<AdminReports />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </UIProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
