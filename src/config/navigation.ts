import {
  BarChart3,
  Boxes,
  FileText,
  FolderTree,
  Gavel,
  LayoutDashboard,
  LineChart,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UserRole } from '@/types/api';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export type DashboardSection = 'buyer' | 'vendor' | 'company' | 'admin' | 'profile';

export const ROLE_LABELS: Record<UserRole, string> = {
  buyer: 'Acheteur',
  vendor: 'Vendeur',
  vendor_staff: 'Employé',
  admin: 'Admin',
};

export const SECTION_TITLES: Record<DashboardSection, string> = {
  buyer: 'Espace acheteur',
  vendor: 'Espace vendeur',
  company: 'Espace entreprise',
  admin: 'Espace administrateur',
  profile: 'Mon profil',
};

// Point d'entrée depuis les pages publiques (header) vers l'espace connecté d'un rôle : le
// catalogue étant la page d'accueil pour tous (voir router/index.tsx), c'est ce lien qui amène
// vers le dashboard + sidebar (vendor_staff partage l'espace boutique du propriétaire).
export const DASHBOARD_ENTRY: Record<UserRole, { path: string; label: string }> = {
  buyer: { path: '/buyer', label: 'Mon espace' },
  vendor: { path: '/vendor', label: 'Ma boutique' },
  vendor_staff: { path: '/vendor', label: 'Ma boutique' },
  admin: { path: '/admin', label: 'Administration' },
};

const ADMIN_NAV: NavItem[] = [
  { label: 'Tableau de bord', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Utilisateurs', to: '/admin/users', icon: Users },
  { label: 'Litiges', to: '/admin/disputes', icon: Gavel },
  { label: 'Catégories', to: '/admin/categories', icon: FolderTree },
];

const VENDOR_STAFF_NAV: NavItem[] = [
  { label: 'Tableau de bord', to: '/vendor', icon: LayoutDashboard, end: true },
  { label: 'Produits', to: '/vendor/products', icon: Package },
  { label: 'Stock', to: '/vendor/stock', icon: Boxes },
  { label: 'Point de vente', to: '/vendor/pos', icon: ShoppingCart },
  { label: 'Commandes', to: '/vendor/orders', icon: ShoppingBag },
];

// Le propriétaire de la boutique voit en plus la gestion (agents, facturation, pilotage).
const VENDOR_OWNER_NAV: NavItem[] = [
  ...VENDOR_STAFF_NAV,
  { label: 'Fournisseurs', to: '/vendor/suppliers', icon: Truck },
  { label: 'Factures', to: '/vendor/invoices', icon: Receipt },
  { label: 'Devis', to: '/vendor/quotes', icon: FileText },
  { label: 'Promotions', to: '/vendor/promotions', icon: Tag },
  { label: 'Rapports', to: '/vendor/reports', icon: BarChart3 },
  { label: 'Statistiques', to: '/vendor/analytics', icon: LineChart },
  { label: 'Employés', to: '/vendor/staff', icon: Users },
  { label: 'Paramètres', to: '/vendor/settings', icon: Settings },
];

const COMPANY_MEMBER_NAV: NavItem[] = [
  { label: 'Tableau de bord', to: '/company', icon: LayoutDashboard, end: true },
  { label: 'Commandes', to: '/company/orders', icon: ShoppingBag },
];

// Seul le propriétaire du compte entreprise gère les membres (cf. isOwner dans CompanyDashboardPage).
const COMPANY_OWNER_NAV: NavItem[] = [
  ...COMPANY_MEMBER_NAV,
  { label: 'Membres', to: '/company/members', icon: Users },
];

interface GetSidebarNavParams {
  section: DashboardSection;
  role: UserRole;
  isCompanyOwner: boolean;
}

// 'buyer' et 'profile' ne sont jamais résolus ici : un simple acheteur n'entre plus dans
// DashboardLayout (voir router/index.tsx et le garde dans DashboardLayout.tsx) — seuls
// vendor/company/admin ont une sidebar.
export function getSidebarNav({ section, role, isCompanyOwner }: GetSidebarNavParams): NavItem[] {
  switch (section) {
    case 'admin':
      return ADMIN_NAV;
    case 'vendor':
      return role === 'vendor' ? VENDOR_OWNER_NAV : VENDOR_STAFF_NAV;
    case 'company':
      return isCompanyOwner ? COMPANY_OWNER_NAV : COMPANY_MEMBER_NAV;
    default:
      return [];
  }
}
