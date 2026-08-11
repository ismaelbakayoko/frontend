import { apiClient } from '@/lib/axios';
import type { ApiResponse, Invoice, InvoiceDetail } from '@/types/api';

export async function generateInvoiceForPosSale(saleId: string): Promise<Invoice> {
  const { data } = await apiClient.post<ApiResponse<Invoice>>(`/invoices/pos-sales/${saleId}`);
  return data.data;
}

export async function generateInvoiceForVendorOrder(vendorOrderId: string): Promise<Invoice> {
  const { data } = await apiClient.post<ApiResponse<Invoice>>(
    `/invoices/vendor-orders/${vendorOrderId}`,
  );
  return data.data;
}

export async function fetchInvoice(invoiceId: string): Promise<InvoiceDetail> {
  const { data } = await apiClient.get<ApiResponse<InvoiceDetail>>(`/invoices/${invoiceId}`);
  return data.data;
}

export async function fetchInvoices(): Promise<Invoice[]> {
  const { data } = await apiClient.get<ApiResponse<Invoice[]>>('/invoices', {
    params: { limit: 50 },
  });
  return data.data;
}
