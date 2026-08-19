import { apiClient } from '@/lib/axios';
import type { ApiResponse, PaginationMeta, Promotion, PromotionDiscountType } from '@/types/api';

export interface PromotionPayload {
  code: string;
  discountType: PromotionDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  startsAt: string;
  endsAt: string;
  usageLimit?: number;
}

export async function fetchMyPromotions(): Promise<{ items: Promotion[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Promotion[]>>('/promotions/mine', {
    params: { limit: 50 },
  });
  return { items: data.data, meta: data.meta };
}

export async function createPromotion(payload: PromotionPayload): Promise<Promotion> {
  const { data } = await apiClient.post<ApiResponse<Promotion>>('/promotions', payload);
  return data.data;
}

export async function updatePromotion(
  promotionId: string,
  payload: Partial<PromotionPayload> & { isActive?: boolean },
): Promise<Promotion> {
  const { data } = await apiClient.patch<ApiResponse<Promotion>>(
    `/promotions/${promotionId}`,
    payload,
  );
  return data.data;
}

export async function removePromotion(promotionId: string): Promise<void> {
  await apiClient.delete(`/promotions/${promotionId}`);
}
