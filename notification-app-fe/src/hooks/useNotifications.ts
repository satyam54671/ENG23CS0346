import { useState, useEffect } from 'react';
import { Notification } from '../types';
import { fetchNotifications } from '../api/notifications';
import { Log } from '../utils/logger';

interface UseNotificationsParams {
  page?: number;
  limit?: number;
  type?: string;
}

interface UseNotificationsResult {
  notifications: Notification[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useNotifications(params?: UseNotificationsParams): UseNotificationsResult {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const page = params?.page ?? 1;
  const limit = params?.limit ?? 10;
  const type = params?.type ?? 'All';

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications({ page, limit, type });
      setNotifications(data.notifications);
      setTotal(data.total ?? data.notifications.length);
      setTotalPages(data.totalPages ?? Math.ceil((data.total ?? 0) / limit));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Log(
      'useNotifications',
      'info',
      'hook',
      `Triggering fetch: page=${page}, limit=${limit}, type=${type}`
    ).catch(() => {});
    
    load();
  }, [page, limit, type]);

  return {
    notifications,
    total,
    totalPages,
    loading,
    error,
    refetch: load
  };
}
