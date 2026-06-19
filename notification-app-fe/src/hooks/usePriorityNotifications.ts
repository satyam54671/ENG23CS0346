import { useState, useEffect } from 'react';
import { ScoredNotification, MinHeap } from '../utils/minHeap';
import { fetchNotifications } from '../api/notifications';
import { computeScoreSync } from '../utils/priorityCalculator';
import { Log } from '../utils/logger';

interface UsePriorityNotificationsParams {
  capacity: number; // 10, 15, 20
  type?: string;     // All, Placement, Result, Event
}

interface UsePriorityNotificationsResult {
  notifications: ScoredNotification[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePriorityNotifications({
  capacity,
  type = 'All'
}: UsePriorityNotificationsParams): UsePriorityNotificationsResult {
  const [notifications, setNotifications] = useState<ScoredNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      await Log(
        'usePriorityNotifications',
        'info',
        'hook',
        `Starting priority heap extraction: capacity=${capacity}, type=${type}`
      );

      // Fetch a larger pool of notifications to find top priority items
      const data = await fetchNotifications({ page: 1, limit: 100, type: 'All' });
      
      let items = data.notifications;
      
      // Calculate scores
      const scoredItems: ScoredNotification[] = items.map((n) => ({
        ...n,
        score: computeScoreSync(n)
      }));

      // Filter by type if specific type is requested
      const filteredScored = type !== 'All'
        ? scoredItems.filter((n) => n.Type === type)
        : scoredItems;

      // Maintain Top N using MinHeap
      const heap = new MinHeap(capacity);
      for (const item of filteredScored) {
        heap.push(item);
      }

      const topScored = heap.sorted();
      setNotifications(topScored);

      await Log(
        'usePriorityNotifications',
        'info',
        'hook',
        `Priority heap extraction completed: returned ${topScored.length} items`
      );
    } catch (err: any) {
      setError(err.message || 'Failed to extract priority notifications');
      await Log(
        'usePriorityNotifications',
        'error',
        'hook',
        `Priority extraction failed: ${err.message || err}`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [capacity, type]);

  return {
    notifications,
    loading,
    error,
    refetch: load
  };
}
