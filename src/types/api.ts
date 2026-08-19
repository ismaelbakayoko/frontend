// Reflète le format de réponse uniforme renvoyé par l'API NestJS (voir ResponseInterceptor côté backend).
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type UserRole = 'buyer' | 'vendor' | 'vendor_staff' | 'admin';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  phone?: string;
  fullName: string;
  roles: UserRole[];
}

// --- Utilisateurs (administration) ---

export interface AdminUserSummary {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  roles: UserRole[];
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserSummary {
  vendorProfile: { id: string; shopName: string } | null;
  companyProfile: { id: string; companyName: string } | null;
  orderCount: number;
}

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export type PosPaymentMethod = 'cash' | 'orange_money' | 'wave' | 'mtn' | 'other';

export interface OpeningHoursDay {
  open?: string;
  close?: string;
  closed?: boolean;
}

export type OpeningHours = Record<string, OpeningHoursDay>;

export type SubscriptionPlan = 'free' | 'premium';

export interface VendorProfile {
  id: string;
  userId: string;
  shopName: string;
  subscriptions?: { plan: SubscriptionPlan; isActive: boolean }[];
  shopDescription?: string | null;
  shopLogoUrl?: string | null;
  shopBannerUrl?: string | null;
  openingHours?: OpeningHours | null;
  acceptedPaymentMethods: PosPaymentMethod[];
  address: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  coverageZones: string[];
  businessRegistrationNumber?: string | null;
  verificationStatus: VerificationStatus;
  verificationDocsUrl?: string | null;
  isActive: boolean;
  commissionRate: number;
  createdAt: string;
  updatedAt: string;
}

export interface VendorDashboardStats {
  productCount: number;
  pendingOrders: number;
  monthRevenue: number;
  walletBalance: number;
}

export type VendorStaffRole = 'manager' | 'cashier' | 'stock_keeper';

export interface VendorStaff {
  id: string;
  vendorId: string;
  userId: string;
  role: VendorStaffRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
  };
}

export type StockAdjustmentReason = 'correction' | 'loss' | 'damage' | 'inventory_count' | 'other';

export interface StockAdjustment {
  id: string;
  vendorId: string;
  productId: string;
  createdByUserId: string;
  quantityDelta: number;
  reason: StockAdjustmentReason;
  notes?: string | null;
  createdAt: string;
  product: { name: string };
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface StockAlertProduct {
  id: string;
  name: string;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
}

export interface Supplier {
  id: string;
  vendorId: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  balance: number;
  createdAt: string;
}

export interface StockEntry {
  id: string;
  vendorId: string;
  productId: string;
  supplierId?: string | null;
  quantityAdded: number;
  unitCost: number;
  totalCost: number;
  date: string;
  notes?: string | null;
  createdAt: string;
  product: { name: string };
  supplier?: { name: string } | null;
}

export interface InventoryOverview {
  activeProductCount: number;
  totalUnitsInStock: number;
  totalRetailValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  entriesThisMonth: number;
  unitsAddedThisMonth: number;
  entriesValueThisMonth: number;
}

// Champs minimaux nécessaires aux sélecteurs de produit (ajustement de stock) — pas une
// représentation complète du produit, qui n'a pas encore d'écran de gestion dédié côté front.
export interface VendorProductSummary {
  id: string;
  name: string;
  stockQuantity: number;
}

// --- Entreprises (B2B) ---
// Un compte entreprise reste un compte "buyer" côté rôle applicatif (voir CompanyContextService
// côté backend) : la CompanyProfile est un profil additif, pas un rôle dédié.

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  legalName?: string | null;
  businessRegistrationNumber?: string | null;
  taxId?: string | null;
  sector?: string | null;
  address: string;
  city: string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  verificationStatus: VerificationStatus;
  verificationDocsUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyDashboardStats {
  memberCount: number;
  orderCount: number;
  totalSpent: number;
  verificationStatus: VerificationStatus;
  isActive: boolean;
}

export type CompanyStaffRole = 'purchaser' | 'viewer';

export interface CompanyStaff {
  id: string;
  companyId: string;
  userId: string;
  role: CompanyStaffRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
  };
}

export interface PendingCompany extends CompanyProfile {
  user: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
  };
}

export interface DeliveryZone {
  id: string;
  vendorId: string;
  name: string;
  fee: number;
  estimatedDays?: number | null;
  isActive: boolean;
  createdAt: string;
}

// --- Catalogue ---

export interface Category {
  id: number;
  name: string;
  parentId?: number | null;
  iconUrl?: string | null;
  slug: string;
  children?: Category[];
}

export interface Product {
  id: string;
  vendorId: string;
  categoryId: number;
  name: string;
  description?: string | null;
  price: number;
  comparePrice?: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  images: string[];
  specifications?: Record<string, unknown> | null;
  isActive: boolean;
  isFeatured: boolean;
  slug: string;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  vendor?: { id: string; shopName: string; city?: string };
}

// --- Point de vente (POS) ---

export interface Customer {
  id: string;
  vendorId: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  totalSpent: number;
  createdAt: string;
}

export interface PosSaleItem {
  id: string;
  posSaleId: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
}

export interface PosSale {
  id: string;
  vendorId: string;
  totalAmount: number;
  paymentMethod: PosPaymentMethod;
  customerId?: string | null;
  notes?: string | null;
  createdAt: string;
  items: PosSaleItem[];
  customer?: Customer | null;
}

// --- Commandes en ligne (vues côté vendeur) ---

export type VendorOrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  id: string;
  vendorOrderId: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
}

export interface VendorOrder {
  id: string;
  orderId: string;
  vendorId: string;
  subtotal: number;
  deliveryFee: number;
  commissionAmount: number;
  vendorPayoutAmount: number;
  status: VendorOrderStatus;
  cancellationReason?: string | null;
  estimatedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  order?: { id: string; deliveryType: string; deliveryAddress?: Record<string, unknown> | null };
}

// --- Factures ---

export type InvoiceSourceType = 'pos_sale' | 'vendor_order';

export interface Invoice {
  id: string;
  vendorId: string;
  number: string;
  sourceType: InvoiceSourceType;
  posSaleId?: string | null;
  vendorOrderId?: string | null;
  issuedAt: string;
  createdAt: string;
}

// --- Panier & commandes acheteur ---

export type OrderPaymentMethod = 'orange_money' | 'mtn_money' | 'wave' | 'genuspay';
export type DeliveryType = 'delivery' | 'pickup';
export type OrderPaymentStatus = 'pending' | 'paid' | 'partially_refunded' | 'fully_refunded';

export interface CartItemDetail {
  id: string;
  buyerId: string;
  productId: string;
  quantity: number;
  addedAt: string;
  product: Product & { vendor: { id: string; shopName: string } };
}

export interface DeliveryAddress {
  address: string;
  city: string;
  district?: string;
  contactPhone?: string;
}

// --- Suivi de livraison ---

export type DeliveryTrackingStatus = 'preparing' | 'in_transit' | 'delivered' | 'failed';

export interface DeliveryTrackingEntry {
  id: string;
  vendorOrderId: string;
  status: DeliveryTrackingStatus;
  notes?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  createdAt: string;
}

export interface OrderVendorSubOrder {
  id: string;
  vendorId: string;
  status: VendorOrderStatus;
  subtotal: number;
  deliveryFee: number;
  estimatedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  vendor: { shopName: string };
  orderItems: OrderItem[];
  productReviews: { productId: string }[];
}

export interface Order {
  id: string;
  buyerId: string;
  companyId?: string | null;
  totalAmount: number;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: OrderPaymentMethod;
  deliveryType: DeliveryType;
  deliveryAddress?: DeliveryAddress | null;
  notes?: string | null;
  createdAt: string;
  vendorOrders: OrderVendorSubOrder[];
}

// Forme renvoyée par GET /companies/:id/orders — projection allégée de Order (pas les mêmes champs
// que l'historique acheteur individuel, voir CompaniesService.orders côté backend).
export interface CompanyOrderSummary {
  id: string;
  totalAmount: number;
  paymentStatus: OrderPaymentStatus;
  createdAt: string;
  buyer: { fullName: string };
  vendorOrders: {
    id: string;
    status: VendorOrderStatus;
    subtotal: number;
    vendor: { shopName: string };
  }[];
}

export interface ProductReview {
  id: string;
  productId: string;
  buyerId: string;
  vendorOrderId: string;
  rating: number;
  comment?: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  buyer: { fullName: string };
}

export interface InvoiceDetail extends Invoice {
  vendor: { shopName: string; address: string; city: string; shopLogoUrl?: string | null };
  posSale?: PosSale | null;
  vendorOrder?:
    | (VendorOrder & {
        order?: {
          buyer: { fullName: string; email?: string | null; phone?: string | null };
          deliveryAddress?: Record<string, unknown> | null;
        };
      })
    | null;
}

// Réponse de GET /auth/me : profil complet, avec la boutique et/ou l'entreprise associées le cas
// échéant (un même utilisateur peut avoir les deux : ex. propriétaire d'une boutique qui achète
// aussi pour le compte d'une entreprise).
export interface UserProfile extends AuthenticatedUser {
  isVerified: boolean;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  vendorProfile: VendorProfile | null;
  companyProfile: CompanyProfile | null;
}

export interface PendingVendor extends VendorProfile {
  user: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
  };
}

export interface AdminStats {
  userCount: number;
  activeVendorCount: number;
  pendingVendorCount: number;
  activeCompanyCount: number;
  pendingCompanyCount: number;
  orderCount: number;
  openDisputeCount: number;
  totalRevenue: number;
}

export interface RevenueTrendPoint {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface RevenueTrend {
  days: RevenueTrendPoint[];
}

// --- Statistiques (module Analytics) ---

export interface VendorTopProduct {
  productId: string;
  name: string;
  quantitySold: number;
  revenue: number;
}

export interface VendorCategoryRevenue {
  categoryId: number;
  categoryName: string;
  revenue: number;
}

export interface VendorAnalyticsOverview {
  period: { start: string; end: string };
  revenue: { current: number; previous: number; changePercent: number | null };
  orderStatusBreakdown: Record<VendorOrderStatus, number>;
  topProducts: VendorTopProduct[];
  revenueByCategory: VendorCategoryRevenue[];
}

export interface TopVendor {
  vendorId: string;
  shopName: string;
  city: string | null;
  revenue: number;
  orderCount: number;
}

export interface AccountingSummary {
  period: { start: string; end: string };
  revenue: number;
  totalExpenses: number;
  margin: number;
  onlineSalesCount: number;
  posSalesCount: number;
}

export interface PosSalesReport {
  period: { start: string; end: string };
  salesCount: number;
  totalRevenue: number;
}

export type DisputeStatus = 'open' | 'in_review' | 'resolved' | 'closed';
export type DisputeReason = 'not_delivered' | 'wrong_product' | 'damaged' | 'other';

export type NotificationType =
  | 'order_confirmed'
  | 'order_delivered'
  | 'new_order'
  | 'low_stock'
  | 'dispute_update'
  | 'subscription';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  vendorOrderId: string;
  buyerId: string;
  reason: DisputeReason;
  description?: string | null;
  status: DisputeStatus;
  resolution?: string | null;
  refundAmount?: number | null;
  createdAt: string;
  updatedAt: string;
  buyer: { fullName: string; email?: string | null };
  vendorOrder?: { id: string; subtotal: number; status: VendorOrderStatus };
}

// --- Promotions ---

export type PromotionDiscountType = 'percentage' | 'fixed_amount';

export interface Promotion {
  id: string;
  vendorId: string;
  code: string;
  discountType: PromotionDiscountType;
  discountValue: number;
  minOrderAmount?: number | null;
  startsAt: string;
  endsAt: string;
  usageLimit?: number | null;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
}

// --- Devis (B2B) ---

export type QuoteStatus = 'requested' | 'responded' | 'accepted' | 'rejected' | 'expired' | 'converted';

export interface QuoteItem {
  id: string;
  quoteId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice?: number | null;
  subtotal?: number | null;
}

export interface Quote {
  id: string;
  buyerId: string;
  vendorId: string;
  companyId?: string | null;
  orderId?: string | null;
  status: QuoteStatus;
  buyerNotes?: string | null;
  vendorMessage?: string | null;
  validUntil?: string | null;
  totalAmount?: number | null;
  createdAt: string;
  updatedAt: string;
  items: QuoteItem[];
  vendor?: { id: string; shopName: string };
  buyer?: { id: string; fullName: string };
}
