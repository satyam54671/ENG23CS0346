import { NotificationsResponse } from '../types';
import { Log } from '../utils/logger';

const API_BASE = 'http://4.224.186.213/evaluation-service/notifications';

interface FetchParams {
  page?: number;
  limit?: number;
  type?: string;
}

/**
 * Fetches notifications from the protected AffordMed evaluation backend.
 * Integrates logging middleware for start, success, and failure.
 */
export async function fetchNotifications(params?: FetchParams): Promise<NotificationsResponse> {
  const stack = 'fetchNotifications';
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 10;
  const type = params?.type ?? 'All';

  // 1. Build request URL with query parameters
  const url = new URL(API_BASE);
  url.searchParams.append('page', String(page));
  url.searchParams.append('limit', String(limit));
  
  if (type && type !== 'All') {
    url.searchParams.append('notification_type', type);
  }

  // 2. Fetch start log
  await Log(
    stack,
    'info',
    'api',
    `Notification fetch started: page=${page}, limit=${limit}, type=${type}`
  );

  // 3. Fetch resource
  try {
    const token = localStorage.getItem('auth_token') || '';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown network error');
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    
    // Validate response schema
    const notifications = data.notifications ?? [];
    const total = data.total ?? notifications.length;
    const totalPages = data.totalPages ?? Math.ceil(total / limit);

    // 4. Fetch success log
    await Log(
      stack,
      'info',
      'api',
      `Notification fetch succeeded: fetched ${notifications.length} items, total count = ${total}`
    );

    return {
      notifications,
      total,
      totalPages
    };
  } catch (error: any) {
    const errMsg = error.message || 'Fetch failed';
    
    // 5. Fetch failure log
    await Log(
      stack,
      'error',
      'api',
      `Notification fetch failed: ${errMsg}`
    );

    throw error;
  }
}
