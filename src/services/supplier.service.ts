import { apiClient } from '@/lib/axios';
import type { ApiResponse, Supplier } from '@/types/api';

export async function fetchSuppliers(): Promise<Supplier[]> {
  const { data } = await apiClient.get<ApiResponse<Supplier[]>>('/suppliers', {
    params: { limit: 100 },
  });
  return data.data;
}

export interface CreateSupplierPayload {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
}

export async function createSupplier(payload: CreateSupplierPayload): Promise<Supplier> {
  const { data } = await apiClient.post<ApiResponse<Supplier>>('/suppliers', payload);
  return data.data;
}

export type UpdateSupplierPayload = Partial<CreateSupplierPayload>;

export async function updateSupplier(id: string, payload: UpdateSupplierPayload): Promise<Supplier> {
  const { data } = await apiClient.patch<ApiResponse<Supplier>>(`/suppliers/${id}`, payload);
  return data.data;
}

export async function removeSupplier(id: string): Promise<void> {
  await apiClient.delete(`/suppliers/${id}`);
}
