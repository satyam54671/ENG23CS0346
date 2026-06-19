import { useState, useEffect } from 'react';
import { Log } from '../utils/logger';

export function useViewedNotifications() {
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('viewed_notification_ids');
      if (stored) {
        setViewedIds(new Set(JSON.parse(stored)));
      }
      Log('useViewedNotifications', 'info', 'hook', 'Loaded viewed notification IDs from localStorage').catch(() => {});
    } catch (e) {
      Log('useViewedNotifications', 'error', 'hook', 'Failed to load viewed notification IDs').catch(() => {});
    }
  }, []);

  const markAsViewed = async (id: string) => {
    if (viewedIds.has(id)) return;

    const newSet = new Set(viewedIds);
    newSet.add(id);
    setViewedIds(newSet);

    try {
      localStorage.setItem('viewed_notification_ids', JSON.stringify(Array.from(newSet)));
      await Log(
        'useViewedNotifications',
        'info',
        'hook',
        `Notification marked as viewed: ID=${id}`
      );
    } catch (e) {
      await Log(
        'useViewedNotifications',
        'error',
        'hook',
        `Failed to persist viewed status: ID=${id}`
      );
    }
  };

  return {
    viewedIds,
    markAsViewed,
  };
}
