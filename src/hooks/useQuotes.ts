import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptQuote,
  convertQuote,
  createQuote,
  fetchMyQuotes,
  fetchVendorQuotes,
  rejectQuote,
  respondQuote,
  type CreateQuotePayload,
  type RespondQuotePayload,
} from '@/services/quote.service';
import type { CreateOrderPayload } from '@/services/order.service';

const MY_QUOTES_KEY = ['quotes', 'mine'];
const VENDOR_QUOTES_KEY = ['quotes', 'vendor'];

export function useMyQuotes() {
  return useQuery({ queryKey: MY_QUOTES_KEY, queryFn: fetchMyQuotes });
}

export function useVendorQuotes() {
  return useQuery({ queryKey: VENDOR_QUOTES_KEY, queryFn: fetchVendorQuotes });
}

export function useCreateQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuotePayload) => createQuote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_QUOTES_KEY });
    },
  });
}

export function useRespondQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ quoteId, payload }: { quoteId: string; payload: RespondQuotePayload }) =>
      respondQuote(quoteId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VENDOR_QUOTES_KEY });
    },
  });
}

export function useAcceptQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (quoteId: string) => acceptQuote(quoteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_QUOTES_KEY });
    },
  });
}

export function useRejectQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ quoteId, reason }: { quoteId: string; reason?: string }) =>
      rejectQuote(quoteId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_QUOTES_KEY });
    },
  });
}

export function useConvertQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ quoteId, payload }: { quoteId: string; payload: CreateOrderPayload }) =>
      convertQuote(quoteId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_QUOTES_KEY });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
