import { apiClient } from '@/lib/axios';
import type { ApiResponse, StockAdjustment, StockAdjustmentReason, StockAlertProduct } from '@/types/api';

export async function fetchStockAlerts(): Promise<StockAlertProduct[]> {
  const { data } = await apiClient.get<ApiResponse<StockAlertProduct[]>>('/accounting/stock/alerts', {
    params: { limit: 100 },
  });
  return data.data;
}

export interface CreateStockAdjustmentPayload {
  productId: string;
  quantityDelta: number;
  reason: StockAdjustmentReason;
  notes?: string;
}

export async function createStockAdjustment(
  payload: CreateStockAdjustmentPayload,
): Promise<StockAdjustment> {
  const { data } = await apiClient.post<ApiResponse<StockAdjustment>>(
    '/accounting/stock/adjustments',
    payload,
  );
  return data.data;
}

export async function fetchStockAdjustments(productId?: string): Promise<StockAdjustment[]> {
  const { data } = await apiClient.get<ApiResponse<StockAdjustment[]>>('/accounting/stock/adjustments', {
    params: { limit: 50, productId },
  });
  return data.data;
}
