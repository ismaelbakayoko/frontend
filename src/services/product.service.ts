import { apiClient } from '@/lib/axios';
import type { ApiResponse, Product } from '@/types/api';

export interface ProductPayload {
  name: string;
  description?: string;
  price: number;
  comparePrice?: number;
  categoryId: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  images?: string[];
  isFeatured?: boolean;
}

export async function fetchMyProducts(search?: string): Promise<Product[]> {
  const { data } = await apiClient.get<ApiResponse<Product[]>>('/products/mine', {
    params: { limit: 100, search: search || undefined },
  });
  return data.data;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const { data } = await apiClient.post<ApiResponse<Product>>('/products', payload);
  return data.data;
}

export async function updateProduct(
  productId: string,
  payload: Partial<ProductPayload>,
): Promise<Product> {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/products/${productId}`, payload);
  return data.data;
}

export async function toggleProductActive(productId: string, isActive: boolean): Promise<Product> {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${productId}/activation`,
    { isActive },
  );
  return data.data;
}

export async function removeProduct(productId: string): Promise<void> {
  await apiClient.delete(`/products/${productId}`);
}
