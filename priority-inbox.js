import logger from "./logging-middleware/index.js";

const API_URL = "http://4.224.186.213/evaluation-service/notifications";
const TOP_N = 10;

const WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

class MinHeap {
  constructor(capacity) {
    this.heap = [];
    this.capacity = capacity;
  }

  peek() {
    return this.heap[0] ?? null;
  }

  size() {
    return this.heap.length;
  }

  push(item) {
    if (this.heap.length < this.capacity) {
      this.heap.push(item);
      this._bubbleUp(this.heap.length - 1);
    } else if (item.score > this.heap[0].score) {
      this.heap[0] = item;
      this._sinkDown(0);
    }
  }

  sorted() {
    return [...this.heap].sort((a, b) => b.score - a.score);
  }

  _bubbleUp(idx) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[idx].score >= this.heap[parent].score) break;
      [this.heap[idx], this.heap[parent]] = [this.heap[parent], this.heap[idx]];
      idx = parent;
    }
  }

  _sinkDown(idx) {
    const length = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < length && this.heap[left].score < this.heap[smallest].score) smallest = left;
      if (right < length && this.heap[right].score < this.heap[smallest].score) smallest = right;
      if (smallest === idx) break;
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }
}

function computeScore(notification) {
  const weight = WEIGHTS[notification.Type] ?? 0;
  const notifTime = new Date(notification.Timestamp.replace(" ", "T")).getTime();
  const now = Date.now();
  const diffMs = now - notifTime;
  const hoursAgo = diffMs / (1000 * 60 * 60);
  const recencyScore = Math.max(0, 1 - hoursAgo / 24);
  return weight * 2 + recencyScore * 5;
}

async function fetchNotifications() {
  logger.info("Fetching notifications", { url: API_URL });
  const response = await fetch(API_URL);
  if (!response.ok) {
    logger.error("API request failed", { status: response.status, statusText: response.statusText });
    throw new Error(`API responded with ${response.status}`);
  }
  const data = await response.json();
  logger.info("Notifications fetched", { count: data.notifications?.length ?? 0 });
  return data.notifications ?? [];
}

async function main() {
  logger.info("Priority inbox started", { topN: TOP_N });

  const notifications = await fetchNotifications();
  logger.info("Processing notifications", { total: notifications.length });

  const heap = new MinHeap(TOP_N);

  for (const n of notifications) {
    const score = computeScore(n);
    logger.debug("Scored notification", { id: n.ID, type: n.Type, score: score.toFixed(4) });
    heap.push({ ...n, score });
  }

  const top = heap.sorted();

  logger.info("Top notifications computed", { count: top.length });

  console.log("\n========== TOP 10 PRIORITY NOTIFICATIONS ==========\n");
  top.forEach((n, i) => {
    console.log(
      `  ${i + 1}. [${n.Type}] ${n.Message}  |  Score: ${n.score.toFixed(4)}  |  ${n.Timestamp}`
    );
  });
  console.log("\n==================================================\n");

  logger.info("Priority inbox finished");
}

main().catch((err) => {
  logger.error("Unhandled error", { message: err.message });
  process.exit(1);
});
