import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cancelVendorOrder,
  fetchVendorOrders,
  updateVendorOrderStatus,
  type UpdatableVendorOrderStatus,
} from '@/services/vendor-order.service';
import type { VendorOrderStatus } from '@/types/api';

const VENDOR_ORDERS_KEY = ['vendor-orders'];

export function useVendorOrders(status?: VendorOrderStatus) {
  return useQuery({
    queryKey: [...VENDOR_ORDERS_KEY, status ?? ''],
    queryFn: () => fetchVendorOrders(status),
  });
}

export function useUpdateVendorOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vendorOrderId,
      status,
    }: {
      vendorOrderId: string;
      status: UpdatableVendorOrderStatus;
    }) => updateVendorOrderStatus(vendorOrderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VENDOR_ORDERS_KEY });
    },
  });
}

export function useCancelVendorOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vendorOrderId, reason }: { vendorOrderId: string; reason: string }) =>
      cancelVendorOrder(vendorOrderId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VENDOR_ORDERS_KEY });
    },
  });
}
