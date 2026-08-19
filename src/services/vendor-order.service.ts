import { apiClient } from '@/lib/axios';
import type { ApiResponse, VendorOrder, VendorOrderStatus } from '@/types/api';

export type UpdatableVendorOrderStatus = 'confirmed' | 'preparing' | 'ready' | 'delivered';

export async function fetchVendorOrders(status?: VendorOrderStatus): Promise<VendorOrder[]> {
  const { data } = await apiClient.get<ApiResponse<VendorOrder[]>>('/vendor-orders', {
    params: { limit: 50, status },
  });
  return data.data;
}

export async function updateVendorOrderStatus(
  vendorOrderId: string,
  status: UpdatableVendorOrderStatus,
): Promise<VendorOrder> {
  const { data } = await apiClient.patch<ApiResponse<VendorOrder>>(
    `/vendor-orders/${vendorOrderId}/status`,
    { status },
  );
  return data.data;
}

export async function cancelVendorOrder(vendorOrderId: string, reason: string): Promise<VendorOrder> {
  const { data } = await apiClient.post<ApiResponse<VendorOrder>>(
    `/vendor-orders/${vendorOrderId}/cancel`,
    { reason },
  );
  return data.data;
}
