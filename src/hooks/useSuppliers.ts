import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSupplier,
  fetchSuppliers,
  removeSupplier,
  updateSupplier,
  type CreateSupplierPayload,
  type UpdateSupplierPayload,
} from '@/services/supplier.service';

const SUPPLIERS_KEY = ['suppliers'];

export function useSuppliers() {
  return useQuery({ queryKey: SUPPLIERS_KEY, queryFn: fetchSuppliers });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSupplierPayload) => createSupplier(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSupplierPayload }) =>
      updateSupplier(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}

export function useRemoveSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => removeSupplier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}
