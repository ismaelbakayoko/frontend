import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  InventoryOverview,
  StockAdjustment,
  StockAdjustmentReason,
  StockAlertProduct,
  StockEntry,
} from '@/types/api';

export async function fetchStockAlerts(): Promise<StockAlertProduct[]> {
  const { data } = await apiClient.get<ApiResponse<StockAlertProduct[]>>('/accounting/stock/alerts', {
    params: { limit: 100 },
  });
  return data.data;
}

export async function fetchInventoryOverview(): Promise<InventoryOverview> {
  const { data } = await apiClient.get<ApiResponse<InventoryOverview>>('/accounting/stock/overview');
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

export interface CreateStockEntryPayload {
  productId: string;
  supplierId?: string;
  quantityAdded: number;
  unitCost: number;
  date: string;
  notes?: string;
}

export async function createStockEntry(payload: CreateStockEntryPayload): Promise<StockEntry> {
  const { data } = await apiClient.post<ApiResponse<StockEntry>>('/stock-entries', payload);
  return data.data;
}

export async function fetchStockEntries(productId?: string): Promise<StockEntry[]> {
  const { data } = await apiClient.get<ApiResponse<StockEntry[]>>('/stock-entries', {
    params: { limit: 50, productId },
  });
  return data.data;
}
