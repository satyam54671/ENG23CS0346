import { Notification } from '../types';
import { Log } from './logger';

const WEIGHTS: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

/**
 * Calculates priority score synchronously for a single notification.
 * Formula: weight * 2 + recencyScore * 5
 * recencyScore = max(0, 1 - hoursAgo / 24)
 */
export function computeScoreSync(notification: Notification): number {
  const weight = WEIGHTS[notification.Type] ?? 0;
  let notifTime = Date.now();

  try {
    const formattedTimestamp = notification.Timestamp.replace(' ', 'T');
    const parsed = new Date(formattedTimestamp).getTime();
    if (!isNaN(parsed)) {
      notifTime = parsed;
    } else {
      // Trigger log in background
      Log(
        'computeScoreSync',
        'warn',
        'utils',
        `Malformed timestamp encountered: "${notification.Timestamp}" for notification ID ${notification.ID}`
      ).catch(() => {});
    }
  } catch (error: any) {
    Log(
      'computeScoreSync',
      'error',
      'utils',
      `Error parsing timestamp: "${notification.Timestamp}", ID ${notification.ID}`
    ).catch(() => {});
  }

  const now = Date.now();
  const diffMs = now - notifTime;
  const hoursAgo = diffMs / (1000 * 60 * 60);
  
  // Recency score decays linearly over 24 hours
  const recencyScore = Math.max(0, 1 - hoursAgo / 24);

  return weight * 2 + recencyScore * 5;
}

/**
 * Maps a list of notifications, calculates their scores, and logs the process.
 */
export async function calculatePriorities(
  notifications: Notification[]
): Promise<Notification[]> {
  const stack = 'calculatePriorities';
  
  await Log(
    stack,
    'info',
    'utils',
    `Priority calculation started for ${notifications.length} notifications`
  );

  const scored = notifications.map((n) => {
    const score = computeScoreSync(n);
    return { ...n, score };
  });

  await Log(
    stack,
    'info',
    'utils',
    `Priority calculation completed for ${notifications.length} notifications`
  );

  return scored;
}
