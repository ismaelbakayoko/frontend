import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminRevenueTrend,
  fetchAdminStats,
  fetchDisputes,
  fetchPendingCompanies,
  fetchPendingVendors,
  resolveDispute,
  updateVendorStatus,
  verifyCompany,
  verifyVendor,
  type ResolveDisputePayload,
} from '@/services/admin.service';

const PENDING_VENDORS_KEY = ['admin', 'vendors', 'pending'];
const PENDING_COMPANIES_KEY = ['admin', 'companies', 'pending'];
const ADMIN_STATS_KEY = ['admin', 'stats'];
const DISPUTES_KEY = ['admin', 'disputes'];

export function useAdminStats() {
  return useQuery({ queryKey: ADMIN_STATS_KEY, queryFn: fetchAdminStats });
}

export function useAdminRevenueTrend(days: number) {
  return useQuery({
    queryKey: ['admin', 'stats', 'trend', days],
    queryFn: () => fetchAdminRevenueTrend(days),
  });
}

export function usePendingVendors() {
  return useQuery({ queryKey: PENDING_VENDORS_KEY, queryFn: fetchPendingVendors });
}

export function useVerifyVendor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vendorId,
      status,
      rejectionReason,
    }: {
      vendorId: string;
      status: 'approved' | 'rejected';
      rejectionReason?: string;
    }) => verifyVendor(vendorId, { status, rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PENDING_VENDORS_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_STATS_KEY });
    },
  });
}

export function useUpdateVendorStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vendorId, isActive }: { vendorId: string; isActive: boolean }) =>
      updateVendorStatus(vendorId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_STATS_KEY });
      queryClient.invalidateQueries({ queryKey: ['admin', 'vendor-lookup'] });
    },
  });
}

export function usePendingCompanies() {
  return useQuery({ queryKey: PENDING_COMPANIES_KEY, queryFn: fetchPendingCompanies });
}

export function useVerifyCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      companyId,
      status,
      rejectionReason,
    }: {
      companyId: string;
      status: 'approved' | 'rejected';
      rejectionReason?: string;
    }) => verifyCompany(companyId, { status, rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PENDING_COMPANIES_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_STATS_KEY });
    },
  });
}

export function useDisputes() {
  return useQuery({ queryKey: DISPUTES_KEY, queryFn: fetchDisputes });
}

export function useResolveDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ disputeId, payload }: { disputeId: string; payload: ResolveDisputePayload }) =>
      resolveDispute(disputeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DISPUTES_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_STATS_KEY });
    },
  });
}
