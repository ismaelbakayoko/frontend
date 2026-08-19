import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  OpeningHours,
  PosPaymentMethod,
  RevenueTrend,
  VendorDashboardStats,
  VendorProductSummary,
  VendorProfile,
} from '@/types/api';
import type { RegisterVendorFormValues } from '@/schemas/vendor.schema';

export async function registerVendor(values: RegisterVendorFormValues): Promise<VendorProfile> {
  const { data } = await apiClient.post<ApiResponse<VendorProfile>>('/vendors/register', {
    shopName: values.shopName,
    shopDescription: values.shopDescription || undefined,
    address: values.address,
    city: values.city,
    businessRegistrationNumber: values.businessRegistrationNumber || undefined,
    coverageZones: values.coverageZones
      ? values.coverageZones
          .split(',')
          .map((zone) => zone.trim())
          .filter(Boolean)
      : undefined,
  });
  return data.data;
}

export async function fetchVendorDashboard(vendorId: string): Promise<VendorDashboardStats> {
  const { data } = await apiClient.get<ApiResponse<VendorDashboardStats>>(
    `/vendors/${vendorId}/dashboard`,
  );
  return data.data;
}

export async function fetchVendorRevenueTrend(vendorId: string, days: number): Promise<RevenueTrend> {
  const { data } = await apiClient.get<ApiResponse<RevenueTrend>>(
    `/vendors/${vendorId}/revenue-trend`,
    { params: { days } },
  );
  return data.data;
}

export interface UpdateVendorProfilePayload {
  shopName?: string;
  shopDescription?: string;
  shopLogoUrl?: string;
  shopBannerUrl?: string;
  openingHours?: OpeningHours;
  acceptedPaymentMethods?: PosPaymentMethod[];
  address?: string;
  city?: string;
}

export async function updateVendorProfile(
  vendorId: string,
  payload: UpdateVendorProfilePayload,
): Promise<VendorProfile> {
  const { data } = await apiClient.patch<ApiResponse<VendorProfile>>(
    `/vendors/${vendorId}`,
    payload,
  );
  return data.data;
}

export async function requestPremiumUpgrade(vendorId: string): Promise<void> {
  await apiClient.post(`/vendors/${vendorId}/premium-request`);
}

export async function uploadVendorDocuments(
  vendorId: string,
  verificationDocsUrl: string,
): Promise<VendorProfile> {
  const { data } = await apiClient.post<ApiResponse<VendorProfile>>(
    `/vendors/${vendorId}/documents`,
    { verificationDocsUrl },
  );
  return data.data;
}

// Sert uniquement au sélecteur de produit du formulaire d'ajustement de stock — réutilise
// l'endpoint public existant plutôt que d'introduire un module produits complet côté front.
export async function fetchVendorProducts(vendorId: string): Promise<VendorProductSummary[]> {
  const { data } = await apiClient.get<ApiResponse<VendorProductSummary[]>>(
    `/vendors/${vendorId}/products`,
    { params: { limit: 100 } },
  );
  return data.data;
}
