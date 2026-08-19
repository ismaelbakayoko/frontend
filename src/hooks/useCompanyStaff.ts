import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCompanyStaff,
  fetchCompanyStaff,
  resetCompanyStaffPassword,
  updateCompanyStaff,
  type CreateCompanyStaffPayload,
} from '@/services/company-staff.service';
import type { CompanyStaffRole } from '@/types/api';

function staffKey(companyId: string | undefined) {
  return ['companies', companyId, 'staff'];
}

export function useCompanyStaff(companyId: string | undefined) {
  return useQuery({
    queryKey: staffKey(companyId),
    queryFn: () => fetchCompanyStaff(companyId as string),
    enabled: Boolean(companyId),
  });
}

export function useCreateCompanyStaff(companyId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCompanyStaffPayload) =>
      createCompanyStaff(companyId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKey(companyId) });
    },
  });
}

export function useResetCompanyStaffPassword(companyId: string | undefined) {
  return useMutation({
    mutationFn: (staffId: string) => resetCompanyStaffPassword(companyId as string, staffId),
  });
}

export function useUpdateCompanyStaff(companyId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      role,
      isActive,
    }: {
      staffId: string;
      role?: CompanyStaffRole;
      isActive?: boolean;
    }) => updateCompanyStaff(companyId as string, staffId, { role, isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKey(companyId) });
    },
  });
}
