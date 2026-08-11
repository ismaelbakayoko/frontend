import { apiClient } from '@/lib/axios';
import type { ApiResponse, CartItemDetail } from '@/types/api';

export async function fetchCart(): Promise<CartItemDetail[]> {
  const { data } = await apiClient.get<ApiResponse<CartItemDetail[]>>('/cart');
  return data.data;
}

export async function addCartItem(productId: string, quantity: number): Promise<CartItemDetail> {
  const { data } = await apiClient.post<ApiResponse<CartItemDetail>>('/cart/items', {
    productId,
    quantity,
  });
  return data.data;
}

export async function updateCartItem(itemId: string, quantity: number): Promise<CartItemDetail> {
  const { data } = await apiClient.patch<ApiResponse<CartItemDetail>>(`/cart/items/${itemId}`, {
    quantity,
  });
  return data.data;
}

export async function removeCartItem(itemId: string): Promise<void> {
  await apiClient.delete(`/cart/items/${itemId}`);
}

export async function clearCart(): Promise<void> {
  await apiClient.delete('/cart');
}
