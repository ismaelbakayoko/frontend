import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { CatalogPage } from '@/pages/public/CatalogPage';
import { ProductDetailPage } from '@/pages/public/ProductDetailPage';
import { VendorStorefrontPage } from '@/pages/public/VendorStorefrontPage';
import { BuyerDashboardPage } from '@/pages/buyer/BuyerDashboardPage';
import { CartPage } from '@/pages/buyer/CartPage';
import { CheckoutPage } from '@/pages/buyer/CheckoutPage';
import { VendorDashboardPage } from '@/pages/vendor/VendorDashboardPage';
import { VendorRegisterPage } from '@/pages/vendor/VendorRegisterPage';
import { VendorSettingsPage } from '@/pages/vendor/VendorSettingsPage';
import { VendorStockPage } from '@/pages/vendor/VendorStockPage';
import { VendorSuppliersPage } from '@/pages/vendor/VendorSuppliersPage';
import { VendorStaffPage } from '@/pages/vendor/VendorStaffPage';
import { VendorProductsPage } from '@/pages/vendor/VendorProductsPage';
import { VendorPosPage } from '@/pages/vendor/VendorPosPage';
import { VendorOrdersPage } from '@/pages/vendor/VendorOrdersPage';
import { VendorInvoicesPage } from '@/pages/vendor/VendorInvoicesPage';
import { VendorInvoicePage } from '@/pages/vendor/VendorInvoicePage';
import { VendorReportsPage } from '@/pages/vendor/VendorReportsPage';
import { VendorAnalyticsPage } from '@/pages/vendor/VendorAnalyticsPage';
import { VendorPromotionsPage } from '@/pages/vendor/VendorPromotionsPage';
import { VendorQuotesPage } from '@/pages/vendor/VendorQuotesPage';
import { BuyerQuotesPage } from '@/pages/buyer/BuyerQuotesPage';
import { CompanyDashboardPage } from '@/pages/company/CompanyDashboardPage';
import { CompanyRegisterPage } from '@/pages/company/CompanyRegisterPage';
import { CompanyMembersPage } from '@/pages/company/CompanyMembersPage';
import { CompanyOrdersPage } from '@/pages/company/CompanyOrdersPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminDisputesPage } from '@/pages/admin/AdminDisputesPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { ProfilePage } from '@/pages/account/ProfilePage';

// Structure des routes alignée sur les trois espaces définis dans le cahier des charges :
// /buyer/*, /vendor/* (free + premium), /admin/*. Les pages dédiées seront ajoutées au fil
// du développement de chaque fonctionnalité (voir .claude/commands/new-feature.md).
//
// La plateforme s'adresse d'abord à un visiteur-acheteur : la page d'accueil est donc le
// catalogue (parcours libre, sans compte), pas une page vitrine. Un vendeur connecté atterrit
// aussi sur le catalogue et rejoint son espace boutique via le lien "Ma boutique" du header
// (voir MainLayout) ; se connecter/s'inscrire ne redirige plus automatiquement vers un dashboard
// (sauf admin, qui n'a pas d'usage catalogue) — voir routeForRole dans useAuth.ts.
//
// Un simple acheteur (role buyer) n'a pas de dashboard à sidebar : son "espace" (profil, panier,
// commandes) reste dans le chrome principal (MainLayout), comme un site e-commerce classique —
// voir BuyerDashboardPage, qui consolide profil + commandes en une seule page. La sidebar
// (DashboardLayout) ne sert donc qu'aux espaces de gestion : boutique (vendor), entreprise
// (company, accessible à un buyer qui gère une entreprise) et administration.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <CatalogPage /> },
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
          { path: 'quotes', element: <BuyerQuotesPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/',
    // Espaces de gestion (boutique/entreprise/admin) : sidebar + topbar dédiées (voir
    // DashboardLayout), qui gère elle-même la redirection si l'utilisateur n'est pas authentifié.
    element: <DashboardLayout />,
    children: [
      {
        path: 'profile',
        element: <ProtectedRoute />,
        children: [{ index: true, element: <ProfilePage /> }],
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
          { path: 'suppliers', element: <VendorSuppliersPage /> },
          { path: 'staff', element: <VendorStaffPage /> },
          { path: 'products', element: <VendorProductsPage /> },
          { path: 'pos', element: <VendorPosPage /> },
          { path: 'orders', element: <VendorOrdersPage /> },
          { path: 'invoices', element: <VendorInvoicesPage /> },
          { path: 'invoices/:invoiceId', element: <VendorInvoicePage /> },
          { path: 'reports', element: <VendorReportsPage /> },
          { path: 'analytics', element: <VendorAnalyticsPage /> },
          { path: 'promotions', element: <VendorPromotionsPage /> },
          { path: 'quotes', element: <VendorQuotesPage /> },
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
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'disputes', element: <AdminDisputesPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
        ],
      },
      // Garde le chrome de gestion (sidebar + topbar) pour une URL invalide sous /vendor, /company
      // ou /admin, plutôt que de retomber sur le 404 du chrome public (voir MainLayout ci-dessus).
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
