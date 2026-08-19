import { apiClient } from '@/lib/axios';
import type { ApiResponse, CompanyStaff, CompanyStaffRole } from '@/types/api';

export interface CreateCompanyStaffPayload {
  fullName: string;
  email?: string;
  phone?: string;
  role: CompanyStaffRole;
}

export interface CreatedCompanyStaffResult {
  staff: CompanyStaff;
  temporaryPassword: string;
}

export async function fetchCompanyStaff(companyId: string): Promise<CompanyStaff[]> {
  const { data } = await apiClient.get<ApiResponse<CompanyStaff[]>>(
    `/companies/${companyId}/staff`,
    { params: { limit: 100 } },
  );
  return data.data;
}

export async function createCompanyStaff(
  companyId: string,
  payload: CreateCompanyStaffPayload,
): Promise<CreatedCompanyStaffResult> {
  const { data } = await apiClient.post<ApiResponse<CreatedCompanyStaffResult>>(
    `/companies/${companyId}/staff`,
    payload,
  );
  return data.data;
}

export async function resetCompanyStaffPassword(
  companyId: string,
  staffId: string,
): Promise<{ temporaryPassword: string }> {
  const { data } = await apiClient.post<ApiResponse<{ temporaryPassword: string }>>(
    `/companies/${companyId}/staff/${staffId}/reset-password`,
  );
  return data.data;
}

export async function updateCompanyStaff(
  companyId: string,
  staffId: string,
  payload: { role?: CompanyStaffRole; isActive?: boolean },
): Promise<CompanyStaff> {
  const { data } = await apiClient.patch<ApiResponse<CompanyStaff>>(
    `/companies/${companyId}/staff/${staffId}`,
    payload,
  );
  return data.data;
}
