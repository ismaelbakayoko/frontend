import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addDeliveryTrackingEntry,
  fetchDeliveryTracking,
  type CreateDeliveryTrackingPayload,
} from '@/services/delivery-tracking.service';

function trackingKey(vendorOrderId: string): unknown[] {
  return ['vendor-orders', vendorOrderId, 'tracking'];
}

export function useDeliveryTracking(vendorOrderId: string, enabled = true) {
  return useQuery({
    queryKey: trackingKey(vendorOrderId),
    queryFn: () => fetchDeliveryTracking(vendorOrderId),
    enabled,
  });
}

export function useAddDeliveryTrackingEntry(vendorOrderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDeliveryTrackingPayload) =>
      addDeliveryTrackingEntry(vendorOrderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trackingKey(vendorOrderId) });
    },
  });
}
