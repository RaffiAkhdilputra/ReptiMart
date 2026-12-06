import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { PublicLayout } from './components/layout/PublicLayout'
import { AuthLayout } from './components/layout/AuthLayout'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { RequireAuth, GuestOnly } from './components/routing/RequireAuth'
import { ScrollToTop } from './components/routing/ScrollToTop'
import { ToastHost } from './components/common/ToastHost'

import { HomePage } from './pages/public/HomePage'
import { ShopPage } from './pages/public/ShopPage'
import { ProductDetailPage } from './pages/public/ProductDetailPage'
import { ReptilesPage } from './pages/public/ReptilesPage'
import { ArticlesPage } from './pages/public/ArticlesPage'
import { ArticleDetailPage } from './pages/public/ArticleDetailPage'
import { NotFoundPage } from './pages/public/NotFoundPage'

import { LoginPage } from './pages/auth/LoginPage'
import { RegisterCustomerPage } from './pages/auth/RegisterCustomerPage'
import { RegisterSellerPage } from './pages/auth/RegisterSellerPage'

import { CartPage } from './pages/customer/CartPage'
import { CheckoutPage } from './pages/customer/CheckoutPage'
import { PaymentPage } from './pages/customer/PaymentPage'
import { OrdersPage } from './pages/customer/OrdersPage'
import { OrderDetailPage } from './pages/customer/OrderDetailPage'
import { ProfilePage } from './pages/customer/ProfilePage'

import { SellerOverviewPage } from './pages/seller/SellerOverviewPage'
import { SellerProductsPage } from './pages/seller/SellerProductsPage'
import { SellerProductFormPage } from './pages/seller/SellerProductFormPage'
import { SellerOrdersPage } from './pages/seller/SellerOrdersPage'
import { SellerOrderDetailPage } from './pages/seller/SellerOrderDetailPage'
import { SellerProfilePage } from './pages/seller/SellerProfilePage'

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { AdminSellersPage } from './pages/admin/AdminSellersPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminOrderDetailPage } from './pages/admin/AdminOrderDetailPage'
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage'
import { AdminArticleFormPage } from './pages/admin/AdminArticleFormPage'
import { AdminReportsPage } from './pages/admin/AdminReportsPage'

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="product/:slug" element={<ProductDetailPage />} />
            <Route path="reptiles" element={<ReptilesPage />} />
            <Route path="care" element={<ArticlesPage />} />
            <Route path="care/:slug" element={<ArticleDetailPage />} />
            <Route path="cart" element={<CartPage />} />

            <Route element={<RequireAuth />}>
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="payment/:orderId" element={<PaymentPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route element={<AuthLayout />}>
            <Route element={<GuestOnly />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterCustomerPage />} />
              <Route path="register/seller" element={<RegisterSellerPage />} />
            </Route>
          </Route>

          <Route element={<RequireAuth roles={['seller']} />}>
            <Route path="seller" element={<DashboardLayout />}>
              <Route index element={<SellerOverviewPage />} />
              <Route path="products" element={<SellerProductsPage />} />
              <Route path="products/new" element={<SellerProductFormPage />} />
              <Route path="products/:id/edit" element={<SellerProductFormPage />} />
              <Route path="orders" element={<SellerOrdersPage />} />
              <Route path="orders/:orderId" element={<SellerOrderDetailPage />} />
              <Route path="profile" element={<SellerProfilePage />} />
            </Route>
          </Route>

          <Route element={<RequireAuth roles={['admin']} />}>
            <Route path="admin" element={<DashboardLayout />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="sellers" element={<AdminSellersPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:orderId" element={<AdminOrderDetailPage />} />
              <Route path="articles" element={<AdminArticlesPage />} />
              <Route path="articles/new" element={<AdminArticleFormPage />} />
              <Route path="articles/:id/edit" element={<AdminArticleFormPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
            </Route>
          </Route>
        </Routes>
        <ToastHost />
      </ErrorBoundary>
    </BrowserRouter>
  )
}
