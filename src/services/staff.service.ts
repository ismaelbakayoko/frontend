import { apiClient } from '@/lib/axios';
import type { ApiResponse, VendorStaff, VendorStaffRole } from '@/types/api';

export interface CreateStaffPayload {
  fullName: string;
  email?: string;
  phone?: string;
  role: VendorStaffRole;
}

export interface CreatedStaffResult {
  staff: VendorStaff;
  temporaryPassword: string;
}

export async function fetchVendorStaff(vendorId: string): Promise<VendorStaff[]> {
  const { data } = await apiClient.get<ApiResponse<VendorStaff[]>>(`/vendors/${vendorId}/staff`, {
    params: { limit: 100 },
  });
  return data.data;
}

export async function createVendorStaff(
  vendorId: string,
  payload: CreateStaffPayload,
): Promise<CreatedStaffResult> {
  const { data } = await apiClient.post<ApiResponse<CreatedStaffResult>>(
    `/vendors/${vendorId}/staff`,
    payload,
  );
  return data.data;
}

export async function resetVendorStaffPassword(
  vendorId: string,
  staffId: string,
): Promise<{ temporaryPassword: string }> {
  const { data } = await apiClient.post<ApiResponse<{ temporaryPassword: string }>>(
    `/vendors/${vendorId}/staff/${staffId}/reset-password`,
  );
  return data.data;
}

export async function updateVendorStaff(
  vendorId: string,
  staffId: string,
  payload: { role?: VendorStaffRole; isActive?: boolean },
): Promise<VendorStaff> {
  const { data } = await apiClient.patch<ApiResponse<VendorStaff>>(
    `/vendors/${vendorId}/staff/${staffId}`,
    payload,
  );
  return data.data;
}
