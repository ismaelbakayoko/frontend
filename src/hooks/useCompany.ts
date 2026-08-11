import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  fetchCompanyDashboard,
  fetchCompanyOrders,
  registerCompany,
  updateCompanyProfile,
  type UpdateCompanyProfilePayload,
} from '@/services/company.service';
import { CURRENT_USER_QUERY_KEY } from '@/hooks/useAuth';
import type { RegisterCompanyFormValues } from '@/schemas/company.schema';

export function useRegisterCompany() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: RegisterCompanyFormValues) => registerCompany(values),
    onSuccess: async () => {
      // Contrairement à l'inscription vendeur, le rôle applicatif ne change pas (reste "buyer") :
      // il suffit de rafraîchir le profil complet pour que companyProfile apparaisse.
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      navigate('/company');
    },
  });
}

export function useCompanyDashboard(companyId: string | undefined) {
  return useQuery({
    queryKey: ['companies', companyId, 'dashboard'],
    queryFn: () => fetchCompanyDashboard(companyId as string),
    enabled: Boolean(companyId),
  });
}

export function useCompanyOrders(companyId: string | undefined) {
  return useQuery({
    queryKey: ['companies', companyId, 'orders'],
    queryFn: () => fetchCompanyOrders(companyId as string),
    enabled: Boolean(companyId),
  });
}

export function useUpdateCompanyProfile(companyId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCompanyProfilePayload) =>
      updateCompanyProfile(companyId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    },
  });
}
