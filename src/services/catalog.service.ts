import { apiClient } from '@/lib/axios';
import type { ApiResponse, PaginationMeta, Product, VendorProfile } from '@/types/api';

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  vendorId?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function fetchProducts(
  query: ProductQuery,
): Promise<{ items: Product[]; meta: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Product[]>>('/products', { params: query });
  return { items: data.data, meta: data.meta as PaginationMeta };
}

export async function fetchProduct(productId: string): Promise<Product> {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${productId}`);
  return data.data;
}

export async function fetchVendorPublicProfile(vendorId: string): Promise<VendorProfile> {
  const { data } = await apiClient.get<ApiResponse<VendorProfile>>(`/vendors/${vendorId}`);
  return data.data;
}

export async function fetchVendorStorefrontProducts(
  vendorId: string,
  query: { page?: number; limit?: number } = {},
): Promise<{ items: Product[]; meta: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Product[]>>(`/vendors/${vendorId}/products`, {
    params: query,
  });
  return { items: data.data, meta: data.meta as PaginationMeta };
}
