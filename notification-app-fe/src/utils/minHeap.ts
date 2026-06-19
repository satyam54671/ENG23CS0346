import { Notification } from '../types';
import { Log } from './logger';

export type ScoredNotification = Notification & { score: number };

/**
 * A type-safe Min-Heap implementation of size N to track the top-N highest-scoring items.
 * Time Complexity to insert/update: O(log N)
 */
export class MinHeap {
  private heap: ScoredNotification[] = [];
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    Log('MinHeap', 'info', 'utils', `MinHeap initialized with capacity ${capacity}`).catch(() => {});
  }

  public size(): number {
    return this.heap.length;
  }

  public peek(): ScoredNotification | null {
    return this.heap[0] ?? null;
  }

  /**
   * Pushes a scored notification onto the heap.
   * If capacity is reached, compares with the min element and replaces it if the new score is higher.
   */
  public push(item: ScoredNotification): void {
    if (this.heap.length < this.capacity) {
      this.heap.push(item);
      this.bubbleUp(this.heap.length - 1);
    } else if (item.score > this.heap[0].score) {
      // Replace the minimum item with the higher priority item
      this.heap[0] = item;
      this.sinkDown(0);
    }
  }

  /**
   * Extracts and returns the sorted items (highest priority score descending).
   */
  public sorted(): ScoredNotification[] {
    return [...this.heap].sort((a, b) => b.score - a.score);
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[idx].score >= this.heap[parent].score) break;
      this.swap(idx, parent);
      idx = parent;
    }
  }

  private sinkDown(idx: number): void {
    const length = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < length && this.heap[left].score < this.heap[smallest].score) {
        smallest = left;
      }
      if (right < length && this.heap[right].score < this.heap[smallest].score) {
        smallest = right;
      }
      if (smallest === idx) break;

      this.swap(idx, smallest);
      idx = smallest;
    }
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}
