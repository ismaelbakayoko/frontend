import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  fetchVendorDashboard,
  fetchVendorProducts,
  registerVendor,
  updateVendorProfile,
  type UpdateVendorProfilePayload,
} from '@/services/vendor.service';
import {
  createDeliveryZone,
  fetchDeliveryZones,
  removeDeliveryZone,
  type DeliveryZonePayload,
} from '@/services/delivery-zone.service';
import { useAuthStore } from '@/store/auth.store';
import { CURRENT_USER_QUERY_KEY } from '@/hooks/useAuth';
import type { RegisterVendorFormValues } from '@/schemas/vendor.schema';

export function useRegisterVendor() {
  const updateUser = useAuthStore((state) => state.updateUser);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: RegisterVendorFormValues) => registerVendor(values),
    onSuccess: async () => {
      // Le rôle passe de buyer à vendor côté serveur ; on synchronise l'état client puis on
      // rafraîchit le profil complet (qui inclut désormais la boutique) avant de rediriger.
      updateUser({ role: 'vendor' });
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      navigate('/vendor');
    },
  });
}

export function useVendorDashboard(vendorId: string | undefined) {
  return useQuery({
    queryKey: ['vendors', vendorId, 'dashboard'],
    queryFn: () => fetchVendorDashboard(vendorId as string),
    enabled: Boolean(vendorId),
  });
}

export function useVendorProducts(vendorId: string | undefined) {
  return useQuery({
    queryKey: ['vendors', vendorId, 'products'],
    queryFn: () => fetchVendorProducts(vendorId as string),
    enabled: Boolean(vendorId),
  });
}

export function useUpdateVendorProfile(vendorId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateVendorProfilePayload) =>
      updateVendorProfile(vendorId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    },
  });
}

export function useDeliveryZones(vendorId: string | undefined) {
  return useQuery({
    queryKey: ['vendors', vendorId, 'delivery-zones'],
    queryFn: () => fetchDeliveryZones(vendorId as string),
    enabled: Boolean(vendorId),
  });
}

export function useCreateDeliveryZone(vendorId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DeliveryZonePayload) => createDeliveryZone(vendorId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors', vendorId, 'delivery-zones'] });
    },
  });
}

export function useRemoveDeliveryZone(vendorId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (zoneId: string) => removeDeliveryZone(vendorId as string, zoneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors', vendorId, 'delivery-zones'] });
    },
  });
}
