import { useQuery } from '@tanstack/react-query';
import {
  fetchProduct,
  fetchProducts,
  fetchVendorPublicProfile,
  fetchVendorStorefrontProducts,
  searchVendors,
  type ProductQuery,
} from '@/services/catalog.service';

export function useProductList(query: ProductQuery) {
  return useQuery({
    queryKey: ['catalog', 'products', query],
    queryFn: () => fetchProducts(query),
  });
}

export function useProduct(productId: string | undefined) {
  return useQuery({
    queryKey: ['catalog', 'products', productId],
    queryFn: () => fetchProduct(productId as string),
    enabled: Boolean(productId),
  });
}

export function useSearchVendors(search: string) {
  return useQuery({
    queryKey: ['catalog', 'vendors', 'search', search],
    queryFn: () => searchVendors({ search }),
    enabled: search.trim().length > 1,
  });
}

export function useVendorPublicProfile(vendorId: string | undefined) {
  return useQuery({
    queryKey: ['catalog', 'vendors', vendorId],
    queryFn: () => fetchVendorPublicProfile(vendorId as string),
    enabled: Boolean(vendorId),
  });
}

export function useVendorStorefrontProducts(vendorId: string | undefined) {
  return useQuery({
    queryKey: ['catalog', 'vendors', vendorId, 'products'],
    queryFn: () => fetchVendorStorefrontProducts(vendorId as string, { limit: 24 }),
    enabled: Boolean(vendorId),
  });
}
