import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUser, fetchUsers, updateUserStatus, type FetchUsersParams } from '@/services/users.service';

const USERS_KEY = ['admin', 'users'];

export function useUsers(params: FetchUsersParams) {
  return useQuery({
    queryKey: [...USERS_KEY, params],
    queryFn: () => fetchUsers(params),
  });
}

export function useUser(id: string | undefined) {
  return useQuery({
    queryKey: [...USERS_KEY, id],
    queryFn: () => fetchUser(id as string),
    enabled: Boolean(id),
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => updateUserStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  });
}
