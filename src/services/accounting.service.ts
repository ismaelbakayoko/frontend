import { apiClient } from '@/lib/axios';
import type { AccountingSummary, ApiResponse } from '@/types/api';

export async function fetchAccountingSummary(
  periodStart: string,
  periodEnd: string,
): Promise<AccountingSummary> {
  const { data } = await apiClient.get<ApiResponse<AccountingSummary>>('/accounting/summary', {
    params: { periodStart, periodEnd },
  });
  return data.data;
}
