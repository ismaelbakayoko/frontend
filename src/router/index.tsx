import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { HomePage } from '@/pages/public/HomePage';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { CatalogPage } from '@/pages/public/CatalogPage';
import { ProductDetailPage } from '@/pages/public/ProductDetailPage';
import { VendorStorefrontPage } from '@/pages/public/VendorStorefrontPage';
import { BuyerDashboardPage } from '@/pages/buyer/BuyerDashboardPage';
import { CartPage } from '@/pages/buyer/CartPage';
import { CheckoutPage } from '@/pages/buyer/CheckoutPage';
import { BuyerOrdersPage } from '@/pages/buyer/BuyerOrdersPage';
import { VendorDashboardPage } from '@/pages/vendor/VendorDashboardPage';
import { VendorRegisterPage } from '@/pages/vendor/VendorRegisterPage';
import { VendorSettingsPage } from '@/pages/vendor/VendorSettingsPage';
import { VendorStockPage } from '@/pages/vendor/VendorStockPage';
import { VendorStaffPage } from '@/pages/vendor/VendorStaffPage';
import { VendorProductsPage } from '@/pages/vendor/VendorProductsPage';
import { VendorPosPage } from '@/pages/vendor/VendorPosPage';
import { VendorOrdersPage } from '@/pages/vendor/VendorOrdersPage';
import { VendorInvoicesPage } from '@/pages/vendor/VendorInvoicesPage';
import { VendorInvoicePage } from '@/pages/vendor/VendorInvoicePage';
import { CompanyDashboardPage } from '@/pages/company/CompanyDashboardPage';
import { CompanyRegisterPage } from '@/pages/company/CompanyRegisterPage';
import { CompanyMembersPage } from '@/pages/company/CompanyMembersPage';
import { CompanyOrdersPage } from '@/pages/company/CompanyOrdersPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminDisputesPage } from '@/pages/admin/AdminDisputesPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';

// Structure des routes alignée sur les trois espaces définis dans le cahier des charges :
// /buyer/*, /vendor/* (free + premium), /admin/*. Les pages dédiées seront ajoutées au fil
// du développement de chaque fonctionnalité (voir .claude/commands/new-feature.md).
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'vendors/:id', element: <VendorStorefrontPage /> },
      {
        path: 'buyer',
        element: <ProtectedRoute allowedRoles={['buyer']} />,
        children: [
          { index: true, element: <BuyerDashboardPage /> },
          { path: 'cart', element: <CartPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders', element: <BuyerOrdersPage /> },
        ],
      },
      {
        path: 'vendor',
        // Un buyer doit pouvoir accéder à cet espace pour créer sa boutique (passage au rôle vendor).
        // vendor_staff couvre les employés, qui partagent cet espace sans pouvoir créer de boutique.
        element: <ProtectedRoute allowedRoles={['buyer', 'vendor', 'vendor_staff']} />,
        children: [
          { index: true, element: <VendorDashboardPage /> },
          { path: 'register', element: <VendorRegisterPage /> },
          { path: 'settings', element: <VendorSettingsPage /> },
          { path: 'stock', element: <VendorStockPage /> },
          { path: 'staff', element: <VendorStaffPage /> },
          { path: 'products', element: <VendorProductsPage /> },
          { path: 'pos', element: <VendorPosPage /> },
          { path: 'orders', element: <VendorOrdersPage /> },
          { path: 'invoices', element: <VendorInvoicesPage /> },
          { path: 'invoices/:invoiceId', element: <VendorInvoicePage /> },
        ],
      },
      {
        path: 'company',
        // Un compte entreprise reste un "buyer" côté rôle applicatif (voir CompanyContextService
        // côté backend) : cet espace est donc accessible à tout buyer, comme /vendor l'est pour
        // un buyer qui n'a pas encore de boutique.
        element: <ProtectedRoute allowedRoles={['buyer']} />,
        children: [
          { index: true, element: <CompanyDashboardPage /> },
          { path: 'register', element: <CompanyRegisterPage /> },
          { path: 'members', element: <CompanyMembersPage /> },
          { path: 'orders', element: <CompanyOrdersPage /> },
        ],
      },
      {
        path: 'admin',
        element: <ProtectedRoute allowedRoles={['admin']} />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'disputes', element: <AdminDisputesPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
