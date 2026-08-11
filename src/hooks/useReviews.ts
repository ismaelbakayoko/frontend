import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReview, fetchProductReviews, type CreateReviewPayload } from '@/services/review.service';

export function useProductReviews(productId: string | undefined) {
  return useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => fetchProductReviews(productId as string),
    enabled: Boolean(productId),
  });
}

export function useCreateReview(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReviewPayload) => createReview(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'buyer', 'history'] });
    },
  });
}
