import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  CompanyDashboardStats,
  CompanyOrderSummary,
  CompanyProfile,
  PaginationMeta,
} from '@/types/api';
import type { RegisterCompanyFormValues } from '@/schemas/company.schema';

function emptyToUndefined(value: string): string | undefined {
  return value ? value : undefined;
}

export async function registerCompany(values: RegisterCompanyFormValues): Promise<CompanyProfile> {
  const { data } = await apiClient.post<ApiResponse<CompanyProfile>>('/companies/register', {
    companyName: values.companyName,
    legalName: emptyToUndefined(values.legalName ?? ''),
    sector: emptyToUndefined(values.sector ?? ''),
    address: values.address,
    city: values.city,
    contactPhone: emptyToUndefined(values.contactPhone ?? ''),
    contactEmail: emptyToUndefined(values.contactEmail ?? ''),
    businessRegistrationNumber: emptyToUndefined(values.businessRegistrationNumber ?? ''),
    taxId: emptyToUndefined(values.taxId ?? ''),
  });
  return data.data;
}

export async function fetchCompanyDashboard(companyId: string): Promise<CompanyDashboardStats> {
  const { data } = await apiClient.get<ApiResponse<CompanyDashboardStats>>(
    `/companies/${companyId}/dashboard`,
  );
  return data.data;
}

export interface UpdateCompanyProfilePayload {
  companyName?: string;
  legalName?: string;
  sector?: string;
  address?: string;
  city?: string;
  contactPhone?: string;
  contactEmail?: string;
  businessRegistrationNumber?: string;
  taxId?: string;
}

export async function updateCompanyProfile(
  companyId: string,
  payload: UpdateCompanyProfilePayload,
): Promise<CompanyProfile> {
  const { data } = await apiClient.patch<ApiResponse<CompanyProfile>>(
    `/companies/${companyId}`,
    payload,
  );
  return data.data;
}

export async function fetchCompanyOrders(
  companyId: string,
): Promise<{ items: CompanyOrderSummary[]; meta?: PaginationMeta }> {
  const { data } = await apiClient.get<ApiResponse<CompanyOrderSummary[]>>(
    `/companies/${companyId}/orders`,
    { params: { limit: 50 } },
  );
  return { items: data.data, meta: data.meta };
}
