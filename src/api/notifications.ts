import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Notification, NotificationsResponse } from '@/types'

/**
 * Get all notifications
 */
export async function getNotifications(): Promise<NotificationsResponse> {
  const response = await apiClient.get<NotificationsResponse>(endpoints.notifications())
  return response.data
}

/**
 * Get notification by ID
 */
export async function getNotificationById(id: string): Promise<Notification> {
  const response = await apiClient.get<Notification>(`${endpoints.notifications()}/${id}`)
  return response.data
}

