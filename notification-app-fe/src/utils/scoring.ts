import { Notification } from '../types';
import { computeScoreSync } from './priorityCalculator';

/**
 * Wrapper utility for computeScoreSync.
 */
export function computeScore(notification: Notification): number {
  return computeScoreSync(notification);
}
