import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';

export async function initiatePayment(orderId: string): Promise<{ checkoutUrl: string }> {
  const { data } = await apiClient.post<ApiResponse<{ checkoutUrl: string }>>('/payments/initiate', {
    orderId,
  });
  return data.data;
}
