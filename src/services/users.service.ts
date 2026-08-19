import { apiClient } from '@/lib/axios';
import type { AdminUserDetail, AdminUserSummary, ApiResponse, PaginationMeta, UserRole } from '@/types/api';

export interface FetchUsersParams {
  page?: number;
  role?: UserRole;
  search?: string;
}

export async function fetchUsers(
  params: FetchUsersParams,
): Promise<{ items: AdminUserSummary[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<AdminUserSummary[]>>('/users', {
    params: { limit: 20, ...params },
  });
  return { items: data.data, meta: data.meta };
}

export async function fetchUser(id: string): Promise<AdminUserDetail> {
  const { data } = await apiClient.get<ApiResponse<AdminUserDetail>>(`/users/${id}`);
  return data.data;
}

export async function updateUserStatus(id: string, isActive: boolean): Promise<AdminUserSummary> {
  const { data } = await apiClient.patch<ApiResponse<AdminUserSummary>>(`/users/${id}/status`, {
    isActive,
  });
  return data.data;
}
