import { apiClient } from '@/lib/axios';
import type { ApiResponse, AuthenticatedUser, UserProfile } from '@/types/api';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
}

// Les formulaires envoient toujours email/phone (potentiellement vides) ; on ne transmet à l'API
// que les champs réellement renseignés, conformément aux DTO backend (email ou phone, pas les deux vides).
function cleanIdentifier<T extends { email?: string; phone?: string }>(values: T): T {
  return {
    ...values,
    email: values.email || undefined,
    phone: values.phone || undefined,
  };
}

export async function register(values: RegisterFormValues): Promise<AuthSession> {
  const { data } = await apiClient.post<ApiResponse<AuthSession>>(
    '/auth/register',
    cleanIdentifier(values),
  );
  return data.data;
}

export async function login(values: LoginFormValues): Promise<AuthSession> {
  const { data } = await apiClient.post<ApiResponse<AuthSession>>('/auth/login', cleanIdentifier(values));
  return data.data;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const { data } = await apiClient.get<ApiResponse<UserProfile>>('/auth/me');
  return data.data;
}
