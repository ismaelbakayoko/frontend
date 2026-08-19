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

export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', { email });
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const { data } = await apiClient.get<ApiResponse<UserProfile>>('/auth/me');
  return data.data;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
}

// AuthService.updateProfile ne renvoie que la ligne User mise à jour (pas vendorProfile/companyProfile,
// contrairement à /auth/me) — on invalide plutôt CURRENT_USER_QUERY_KEY pour rafraîchir le profil complet.
export interface UpdatedUser {
  id: string;
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<UpdatedUser> {
  const { data } = await apiClient.patch<ApiResponse<UpdatedUser>>('/auth/profile', payload);
  return data.data;
}
