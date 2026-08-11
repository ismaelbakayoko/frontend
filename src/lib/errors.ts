import { AxiosError } from 'axios';
import type { ApiResponse } from '@/types/api';

// Extrait un message lisible depuis une erreur Axios formatée selon le contrat API du backend
// ({ success: false, message, data: null }), avec un message de repli générique sinon.
export function getApiErrorMessage(error: unknown, fallback = 'Une erreur est survenue'): string {
  if (error instanceof AxiosError) {
    const payload = error.response?.data as ApiResponse<null> | undefined;
    if (payload?.message) {
      return payload.message;
    }
  }
  return fallback;
}
