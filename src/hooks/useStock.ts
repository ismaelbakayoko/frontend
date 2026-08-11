import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStockAdjustment,
  fetchStockAdjustments,
  fetchStockAlerts,
  type CreateStockAdjustmentPayload,
} from '@/services/stock.service';

const STOCK_ALERTS_KEY = ['accounting', 'stock', 'alerts'];
const STOCK_ADJUSTMENTS_KEY = ['accounting', 'stock', 'adjustments'];

export function useStockAlerts() {
  return useQuery({ queryKey: STOCK_ALERTS_KEY, queryFn: fetchStockAlerts });
}

export function useStockAdjustments() {
  return useQuery({ queryKey: STOCK_ADJUSTMENTS_KEY, queryFn: () => fetchStockAdjustments() });
}

export function useCreateStockAdjustment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStockAdjustmentPayload) => createStockAdjustment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STOCK_ALERTS_KEY });
      queryClient.invalidateQueries({ queryKey: STOCK_ADJUSTMENTS_KEY });
    },
  });
}
