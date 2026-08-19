import { apiClient } from '@/lib/axios';
import type { ApiResponse, DeliveryAddress, DeliveryType, Order, OrderPaymentMethod } from '@/types/api';

export interface CreateOrderPayload {
  deliveryType: DeliveryType;
  deliveryAddress?: DeliveryAddress;
  paymentMethod: OrderPaymentMethod;
  notes?: string;
  promoCode?: string;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await apiClient.post<ApiResponse<Order>>('/orders', payload);
  return data.data;
}

export async function fetchBuyerOrders(): Promise<Order[]> {
  const { data } = await apiClient.get<ApiResponse<Order[]>>('/orders/buyer/history', {
    params: { limit: 50 },
  });
  return data.data;
}
