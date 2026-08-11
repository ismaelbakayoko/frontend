import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrder, fetchBuyerOrders, type CreateOrderPayload } from '@/services/order.service';

const BUYER_ORDERS_KEY = ['orders', 'buyer', 'history'];

export function useBuyerOrders() {
  return useQuery({ queryKey: BUYER_ORDERS_KEY, queryFn: fetchBuyerOrders });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: BUYER_ORDERS_KEY });
    },
  });
}
