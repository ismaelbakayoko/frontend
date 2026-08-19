import { apiClient } from '@/lib/axios';
import type { ApiResponse, DeliveryZone } from '@/types/api';

export async function fetchDeliveryZones(vendorId: string): Promise<DeliveryZone[]> {
  const { data } = await apiClient.get<ApiResponse<DeliveryZone[]>>(
    `/vendors/${vendorId}/delivery-zones`,
  );
  return data.data;
}

export interface DeliveryZonePayload {
  name: string;
  fee: number;
  estimatedDays?: number;
}

export async function createDeliveryZone(
  vendorId: string,
  payload: DeliveryZonePayload,
): Promise<DeliveryZone> {
  const { data } = await apiClient.post<ApiResponse<DeliveryZone>>(
    `/vendors/${vendorId}/delivery-zones`,
    payload,
  );
  return data.data;
}

export async function removeDeliveryZone(vendorId: string, zoneId: string): Promise<void> {
  await apiClient.delete(`/vendors/${vendorId}/delivery-zones/${zoneId}`);
}

export async function updateDeliveryZone(
  vendorId: string,
  zoneId: string,
  payload: Partial<DeliveryZonePayload>,
): Promise<DeliveryZone> {
  const { data } = await apiClient.patch<ApiResponse<DeliveryZone>>(
    `/vendors/${vendorId}/delivery-zones/${zoneId}`,
    payload,
  );
  return data.data;
}
