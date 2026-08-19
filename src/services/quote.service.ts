import { apiClient } from '@/lib/axios';
import type { ApiResponse, Order, PaginationMeta, Quote } from '@/types/api';
import type { CreateOrderPayload } from '@/services/order.service';

export interface CreateQuotePayload {
  vendorId: string;
  items: { productId: string; quantity: number }[];
  buyerNotes?: string;
}

export async function createQuote(payload: CreateQuotePayload): Promise<Quote> {
  const { data } = await apiClient.post<ApiResponse<Quote>>('/quotes', payload);
  return data.data;
}

export async function fetchMyQuotes(): Promise<{ items: Quote[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Quote[]>>('/quotes/mine', { params: { limit: 50 } });
  return { items: data.data, meta: data.meta };
}

export async function fetchVendorQuotes(): Promise<{ items: Quote[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<Quote[]>>('/quotes/vendor', { params: { limit: 50 } });
  return { items: data.data, meta: data.meta };
}

export interface RespondQuotePayload {
  items: { quoteItemId: string; unitPrice: number }[];
  vendorMessage?: string;
  validUntil: string;
}

export async function respondQuote(quoteId: string, payload: RespondQuotePayload): Promise<Quote> {
  const { data } = await apiClient.patch<ApiResponse<Quote>>(`/quotes/${quoteId}/respond`, payload);
  return data.data;
}

export async function acceptQuote(quoteId: string): Promise<Quote> {
  const { data } = await apiClient.patch<ApiResponse<Quote>>(`/quotes/${quoteId}/accept`, {});
  return data.data;
}

export async function rejectQuote(quoteId: string, reason?: string): Promise<Quote> {
  const { data } = await apiClient.patch<ApiResponse<Quote>>(`/quotes/${quoteId}/reject`, { reason });
  return data.data;
}

export async function convertQuote(quoteId: string, payload: CreateOrderPayload): Promise<Order> {
  const { data } = await apiClient.post<ApiResponse<Order>>(`/quotes/${quoteId}/convert`, payload);
  return data.data;
}
