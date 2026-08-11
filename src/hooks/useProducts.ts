import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProduct,
  fetchMyProducts,
  removeProduct,
  toggleProductActive,
  updateProduct,
  type ProductPayload,
} from '@/services/product.service';

const MY_PRODUCTS_KEY = ['products', 'mine'];

export function useMyProducts(search?: string) {
  return useQuery({
    queryKey: [...MY_PRODUCTS_KEY, search ?? ''],
    queryFn: () => fetchMyProducts(search),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProductPayload) => createProduct(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PRODUCTS_KEY });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, payload }: { productId: string; payload: Partial<ProductPayload> }) =>
      updateProduct(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PRODUCTS_KEY });
    },
  });
}

export function useToggleProductActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, isActive }: { productId: string; isActive: boolean }) =>
      toggleProductActive(productId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PRODUCTS_KEY });
    },
  });
}

export function useRemoveProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: string) => removeProduct(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PRODUCTS_KEY });
    },
  });
}
