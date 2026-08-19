import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createVendorStaff,
  fetchVendorStaff,
  resetVendorStaffPassword,
  updateVendorStaff,
  type CreateStaffPayload,
} from '@/services/staff.service';
import type { VendorStaffRole } from '@/types/api';

function staffKey(vendorId: string | undefined) {
  return ['vendors', vendorId, 'staff'];
}

export function useVendorStaff(vendorId: string | undefined) {
  return useQuery({
    queryKey: staffKey(vendorId),
    queryFn: () => fetchVendorStaff(vendorId as string),
    enabled: Boolean(vendorId),
  });
}

export function useCreateVendorStaff(vendorId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => createVendorStaff(vendorId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKey(vendorId) });
    },
  });
}

export function useResetVendorStaffPassword(vendorId: string | undefined) {
  return useMutation({
    mutationFn: (staffId: string) => resetVendorStaffPassword(vendorId as string, staffId),
  });
}

export function useUpdateVendorStaff(vendorId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      role,
      isActive,
    }: {
      staffId: string;
      role?: VendorStaffRole;
      isActive?: boolean;
    }) => updateVendorStaff(vendorId as string, staffId, { role, isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKey(vendorId) });
    },
  });
}
