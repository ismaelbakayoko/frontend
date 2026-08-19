import { useQuery } from '@tanstack/react-query';
import { fetchAccountingSummary } from '@/services/accounting.service';

export function useAccountingSummary(periodStart: string, periodEnd: string) {
  return useQuery({
    queryKey: ['accounting', 'summary', periodStart, periodEnd],
    queryFn: () => fetchAccountingSummary(periodStart, periodEnd),
  });
}
