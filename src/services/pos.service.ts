import { apiClient } from '@/lib/axios';
import type { ApiResponse, Customer, PosPaymentMethod, PosSale, PosSalesReport } from '@/types/api';

export interface CreateSalePayload {
  items: { productId: string; quantity: number }[];
  paymentMethod: PosPaymentMethod;
  customerId?: string;
  notes?: string;
}

export async function createSale(payload: CreateSalePayload): Promise<PosSale> {
  const { data } = await apiClient.post<ApiResponse<PosSale>>('/pos/sales', payload);
  return data.data;
}

export async function fetchSales(): Promise<PosSale[]> {
  const { data } = await apiClient.get<ApiResponse<PosSale[]>>('/pos/sales', {
    params: { limit: 50 },
  });
  return data.data;
}

export async function fetchCustomers(): Promise<Customer[]> {
  const { data } = await apiClient.get<ApiResponse<Customer[]>>('/pos/customers', {
    params: { limit: 100 },
  });
  return data.data;
}

export async function createCustomer(payload: {
  name: string;
  phone?: string;
  email?: string;
}): Promise<Customer> {
  const { data } = await apiClient.post<ApiResponse<Customer>>('/pos/customers', payload);
  return data.data;
}

export async function fetchSalesReport(
  periodStart: string,
  periodEnd: string,
): Promise<PosSalesReport> {
  const { data } = await apiClient.get<ApiResponse<PosSalesReport>>('/pos/sales/report', {
    params: { periodStart, periodEnd },
  });
  return data.data;
}
