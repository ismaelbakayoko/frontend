import { apiClient } from '@/lib/axios';
import type { ApiResponse, TopVendor, VendorAnalyticsOverview } from '@/types/api';

export async function fetchVendorAnalyticsOverview(
  periodStart: string,
  periodEnd: string,
): Promise<VendorAnalyticsOverview> {
  const { data } = await apiClient.get<ApiResponse<VendorAnalyticsOverview>>('/analytics/vendor/overview', {
    params: { periodStart, periodEnd },
  });
  return data.data;
}

export async function fetchTopVendors(days: number): Promise<TopVendor[]> {
  const { data } = await apiClient.get<ApiResponse<TopVendor[]>>('/analytics/admin/top-vendors', {
    params: { days },
  });
  return data.data;
}
