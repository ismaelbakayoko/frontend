import { apiClient } from '@/lib/axios';
import type {
  AdminStats,
  ApiResponse,
  Dispute,
  PaginationMeta,
  PendingCompany,
  PendingVendor,
  RevenueTrend,
  VendorProfile,
} from '@/types/api';

export async function fetchAdminStats(): Promise<AdminStats> {
  const { data } = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
  return data.data;
}

export async function fetchAdminRevenueTrend(days: number): Promise<RevenueTrend> {
  const { data } = await apiClient.get<ApiResponse<RevenueTrend>>('/admin/stats/trend', {
    params: { days },
  });
  return data.data;
}

export async function fetchPendingVendors(): Promise<{ items: PendingVendor[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<PendingVendor[]>>('/admin/vendors/pending', {
    params: { limit: 50 },
  });
  return { items: data.data, meta: data.meta };
}

export async function verifyVendor(
  vendorId: string,
  payload: { status: 'approved' | 'rejected'; rejectionReason?: string },
): Promise<PendingVendor> {
  const { data } = await apiClient.patch<ApiResponse<PendingVendor>>(
    `/admin/vendors/${vendorId}/verify`,
    payload,
  );
  return data.data;
}

export async function updateVendorStatus(vendorId: string, isActive: boolean): Promise<VendorProfile> {
  const { data } = await apiClient.patch<ApiResponse<VendorProfile>>(
    `/admin/vendors/${vendorId}/status`,
    { isActive },
  );
  return data.data;
}

export async function fetchPendingCompanies(): Promise<{
  items: PendingCompany[];
  meta?: PaginationMeta;
}> {
  const { data } = await apiClient.get<ApiResponse<PendingCompany[]>>('/admin/companies/pending', {
    params: { limit: 50 },
  });
  return { items: data.data, meta: data.meta };
}

export async function verifyCompany(
  companyId: string,
  payload: { status: 'approved' | 'rejected'; rejectionReason?: string },
): Promise<PendingCompany> {
  const { data } = await apiClient.patch<ApiResponse<PendingCompany>>(
    `/admin/companies/${companyId}/verify`,
    payload,
  );
  return data.data;
}

export async function fetchDisputes(): Promise<{ items: Dispute[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Dispute[]>>('/admin/disputes', {
    params: { limit: 50 },
  });
  return { items: data.data, meta: data.meta };
}

export interface ResolveDisputePayload {
  status: 'in_review' | 'resolved' | 'closed';
  resolution: string;
  refundAmount?: number;
}

export async function resolveDispute(disputeId: string, payload: ResolveDisputePayload): Promise<Dispute> {
  const { data } = await apiClient.patch<ApiResponse<Dispute>>(`/admin/disputes/${disputeId}`, payload);
  return data.data;
}
