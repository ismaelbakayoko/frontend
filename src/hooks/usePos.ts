import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCustomer,
  createSale,
  fetchCustomers,
  fetchSales,
  fetchSalesReport,
  type CreateSalePayload,
} from '@/services/pos.service';

const SALES_KEY = ['pos', 'sales'];
const CUSTOMERS_KEY = ['pos', 'customers'];

export function usePosSales() {
  return useQuery({ queryKey: SALES_KEY, queryFn: fetchSales });
}

export function useCreateSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSalePayload) => createSale(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_KEY });
      queryClient.invalidateQueries({ queryKey: ['products', 'mine'] });
    },
  });
}

export function useCustomers() {
  return useQuery({ queryKey: CUSTOMERS_KEY, queryFn: fetchCustomers });
}

export function useSalesReport(periodStart: string, periodEnd: string) {
  return useQuery({
    queryKey: ['pos', 'sales', 'report', periodStart, periodEnd],
    queryFn: () => fetchSalesReport(periodStart, periodEnd),
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { name: string; phone?: string; email?: string }) =>
      createCustomer(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMERS_KEY });
    },
  });
}
