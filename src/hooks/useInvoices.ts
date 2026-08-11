import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchInvoice,
  fetchInvoices,
  generateInvoiceForPosSale,
  generateInvoiceForVendorOrder,
} from '@/services/invoice.service';

const INVOICES_KEY = ['invoices'];

export function useInvoices() {
  return useQuery({ queryKey: INVOICES_KEY, queryFn: fetchInvoices });
}

export function useInvoice(invoiceId: string | undefined) {
  return useQuery({
    queryKey: ['invoices', invoiceId],
    queryFn: () => fetchInvoice(invoiceId as string),
    enabled: Boolean(invoiceId),
  });
}

export function useGenerateInvoiceForPosSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (saleId: string) => generateInvoiceForPosSale(saleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY });
    },
  });
}

export function useGenerateInvoiceForVendorOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vendorOrderId: string) => generateInvoiceForVendorOrder(vendorOrderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY });
    },
  });
}
