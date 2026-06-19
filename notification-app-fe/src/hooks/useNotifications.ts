import { useState, useEffect } from 'react';
import { Notification } from '../types';
import { fetchNotifications } from '../api/notifications';

interface UseNotificationsResult {
  notifications: Notification[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

export function useNotifications(
  _params?: {
    page?: number;
    limit?: number;
    type?: string;
  }
): UseNotificationsResult {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchNotifications();
        if (active) {
          setNotifications(data.notifications ?? []);
          setTotal(data.total ?? 0);
          setTotalPages(data.totalPages ?? 0);
          setError(null);
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Failed to fetch notifications');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return {
    notifications,
    total,
    totalPages,
    loading,
    error,
  };
}
