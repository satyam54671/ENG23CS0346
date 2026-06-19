import { NotificationsResponse, Notification } from '../types';
import { Log } from '../utils/logger';

const API_BASE = 'http://4.224.186.213/evaluation-service/notifications';
const TIMEOUT_MS = 10000; // 10 second timeout

interface FetchParams {
  page?: number;
  limit?: number;
  type?: string;
}

/**
 * Fetches and deduplicates notifications from the protected AffordMed evaluation backend.
 * Integrates logging middleware for start, success, duplicate warnings, and failure.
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

  // 3. Fetch resource with timeout abort controller
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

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
      headers,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown network error');
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    
    // Validate response schema and deduplicate notifications by ID
    const rawNotifications: Notification[] = data.notifications ?? [];
    const seenIds = new Set<string>();
    const deduplicated: Notification[] = [];

    for (const item of rawNotifications) {
      // Validate structural fields
      if (!item.ID || !item.Type || !item.Message || !item.Timestamp) {
        await Log(
          stack,
          'warn',
          'api',
          `Skipped malformed notification item: ${JSON.stringify(item)}`
        );
        continue;
      }

      if (seenIds.has(item.ID)) {
        await Log(
          stack,
          'warn',
          'api',
          `Duplicate notification ID filtered out: ${item.ID}`
        );
        continue;
      }

      seenIds.add(item.ID);
      deduplicated.push(item);
    }

    const total = data.total ?? deduplicated.length;
    const totalPages = data.totalPages ?? Math.ceil(total / limit);

    // 4. Fetch success log
    await Log(
      stack,
      'info',
      'api',
      `Notification fetch succeeded: returned ${deduplicated.length} items (after deduplication), total count = ${total}`
    );

    return {
      notifications: deduplicated,
      total,
      totalPages
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    let errMsg = error.message || 'Fetch failed';
    if (error.name === 'AbortError') {
      errMsg = `Request timed out after ${TIMEOUT_MS}ms`;
    }
    
    // 5. Fetch failure log
    await Log(
      stack,
      'error',
      'api',
      `Notification fetch failed: ${errMsg}`
    );

    throw new Error(errMsg);
  }
}
