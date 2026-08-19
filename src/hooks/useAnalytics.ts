import { useQuery } from '@tanstack/react-query';
import { fetchTopVendors, fetchVendorAnalyticsOverview } from '@/services/analytics.service';

export function useVendorAnalyticsOverview(periodStart: string, periodEnd: string) {
  return useQuery({
    queryKey: ['analytics', 'vendor', 'overview', periodStart, periodEnd],
    queryFn: () => fetchVendorAnalyticsOverview(periodStart, periodEnd),
  });
}

export function useTopVendors(days: number) {
  return useQuery({
    queryKey: ['analytics', 'admin', 'top-vendors', days],
    queryFn: () => fetchTopVendors(days),
  });
}
