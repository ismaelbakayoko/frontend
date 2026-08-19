import { apiClient } from '@/lib/axios';
import type { ApiResponse, DeliveryTrackingEntry, DeliveryTrackingStatus } from '@/types/api';

export async function fetchDeliveryTracking(vendorOrderId: string): Promise<DeliveryTrackingEntry[]> {
  const { data } = await apiClient.get<ApiResponse<DeliveryTrackingEntry[]>>(
    `/vendor-orders/${vendorOrderId}/tracking`,
  );
  return data.data;
}

export interface CreateDeliveryTrackingPayload {
  status: DeliveryTrackingStatus;
  notes?: string;
  locationLat?: number;
  locationLng?: number;
}

export async function addDeliveryTrackingEntry(
  vendorOrderId: string,
  payload: CreateDeliveryTrackingPayload,
): Promise<DeliveryTrackingEntry> {
  const { data } = await apiClient.post<ApiResponse<DeliveryTrackingEntry>>(
    `/vendor-orders/${vendorOrderId}/tracking`,
    payload,
  );
  return data.data;
}
