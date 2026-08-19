import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStockAdjustment,
  createStockEntry,
  fetchInventoryOverview,
  fetchStockAdjustments,
  fetchStockAlerts,
  fetchStockEntries,
  type CreateStockAdjustmentPayload,
  type CreateStockEntryPayload,
} from '@/services/stock.service';

const STOCK_OVERVIEW_KEY = ['accounting', 'stock', 'overview'];
const STOCK_ALERTS_KEY = ['accounting', 'stock', 'alerts'];
const STOCK_ADJUSTMENTS_KEY = ['accounting', 'stock', 'adjustments'];
const STOCK_ENTRIES_KEY = ['stock-entries'];

export function useInventoryOverview() {
  return useQuery({ queryKey: STOCK_OVERVIEW_KEY, queryFn: fetchInventoryOverview });
}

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
      queryClient.invalidateQueries({ queryKey: STOCK_OVERVIEW_KEY });
    },
  });
}

export function useStockEntries() {
  return useQuery({ queryKey: STOCK_ENTRIES_KEY, queryFn: () => fetchStockEntries() });
}

export function useCreateStockEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStockEntryPayload) => createStockEntry(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STOCK_ENTRIES_KEY });
      queryClient.invalidateQueries({ queryKey: STOCK_ALERTS_KEY });
      queryClient.invalidateQueries({ queryKey: STOCK_OVERVIEW_KEY });
    },
  });
}
