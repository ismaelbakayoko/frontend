import { apiClient } from '@/lib/axios';
import type { ApiResponse, ProductReview } from '@/types/api';

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  const { data } = await apiClient.get<ApiResponse<ProductReview[]>>(
    `/products/${productId}/reviews`,
    { params: { limit: 50 } },
  );
  return data.data;
}

export interface CreateReviewPayload {
  vendorOrderId: string;
  rating: number;
  comment?: string;
}

export async function createReview(
  productId: string,
  payload: CreateReviewPayload,
): Promise<ProductReview> {
  const { data } = await apiClient.post<ApiResponse<ProductReview>>(
    `/products/${productId}/reviews`,
    payload,
  );
  return data.data;
}
