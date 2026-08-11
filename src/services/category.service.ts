import { apiClient } from '@/lib/axios';
import type { ApiResponse, Category } from '@/types/api';

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<ApiResponse<Category[]>>('/categories');
  return data.data;
}

export interface CategoryPayload {
  name: string;
  slug: string;
  parentId?: number;
  iconUrl?: string;
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const { data } = await apiClient.post<ApiResponse<Category>>('/categories', payload);
  return data.data;
}

export async function updateCategory(
  categoryId: number,
  payload: Partial<CategoryPayload>,
): Promise<Category> {
  const { data } = await apiClient.patch<ApiResponse<Category>>(`/categories/${categoryId}`, payload);
  return data.data;
}

export async function removeCategory(categoryId: number): Promise<void> {
  await apiClient.delete(`/categories/${categoryId}`);
}
