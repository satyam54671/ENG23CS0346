import { NotificationsResponse } from '../types';

/**
 * Fetches notifications from the API.
 * To be fully implemented in Prompt 3.
 */
export async function fetchNotifications(
  _params?: {
    page?: number;
    limit?: number;
    type?: string;
  }
): Promise<NotificationsResponse> {
  return {
    notifications: [],
    total: 0,
    totalPages: 0
  };
}
