import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPromotion,
  fetchMyPromotions,
  removePromotion,
  updatePromotion,
  type PromotionPayload,
} from '@/services/promotion.service';

const MY_PROMOTIONS_KEY = ['promotions', 'mine'];

export function useMyPromotions() {
  return useQuery({ queryKey: MY_PROMOTIONS_KEY, queryFn: fetchMyPromotions });
}

export function useCreatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PromotionPayload) => createPromotion(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PROMOTIONS_KEY });
    },
  });
}

export function useUpdatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      promotionId,
      payload,
    }: {
      promotionId: string;
      payload: Partial<PromotionPayload> & { isActive?: boolean };
    }) => updatePromotion(promotionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PROMOTIONS_KEY });
    },
  });
}

export function useRemovePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promotionId: string) => removePromotion(promotionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_PROMOTIONS_KEY });
    },
  });
}
