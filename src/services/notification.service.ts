import { apiClient } from '@/lib/axios';
import type { ApiResponse, AppNotification } from '@/types/api';

export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data } = await apiClient.get<ApiResponse<AppNotification[]>>('/notifications', {
    params: { limit: 20 },
  });
  return data.data;
}

export async function markNotificationAsRead(notificationId: string): Promise<AppNotification> {
  const { data } = await apiClient.patch<ApiResponse<AppNotification>>(
    `/notifications/${notificationId}/read`,
  );
  return data.data;
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await apiClient.patch('/notifications/read-all');
}
