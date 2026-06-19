# Notification System Design Documentation

This document describes the design and architecture of the Notification Priority Inbox System.

---

## 1. Problem Statement
In systems with large volumes of incoming notifications (such as placements, exam results, and college events), users can easily get overwhelmed. A naive chronological inbox displays a high-volume event notice ahead of a critical placement deadline.

**Goal**: Filter, rank, and surface the most important notifications dynamically using a combination of **message type weights** and **time recency**, delivering a "Priority Inbox" showing the Top $N$ ($N \in \{10, 15, 20\}$) notifications.

---

## 2. System Architecture

The frontend notification dashboard consists of three primary components:
1. **API Integration Layer**: Communicates with `evaluation-service/notifications` to fetch the stream of notifications.
2. **Priority Engine**: Combines static weights with a recency decay factor to calculate a priority score. It utilizes a `MinHeap` data structure to maintain the top $N$ items in $O(M \log N)$ time, where $M$ is the number of notifications.
3. **MUI Dashboard Layout**: Dual views ("All Notifications" and "Priority Inbox") with state-persistence for viewed items and live category filters.

```mermaid
graph TD
    A[API Endpoint: notifications] -->|JSON Payload| B[Priority Engine / Calculator]
    B -->|Calculate Score| C[MinHeap of size N]
    C -->|Maintains Top N| D[Priority Inbox Page]
    A -->|Direct List| E[All Notifications Page]
    D -.->|Persistent Read Status| F[(localStorage)]
    E -.->|Persistent Read Status| F
```

---

## 3. Priority Calculation Formula

Each notification is scored based on:
1. **Type Weight**: Static priority based on notification category:
   - **Placement**: Weight = $3$
   - **Result**: Weight = $2$
   - **Event**: Weight = $1$
2. **Recency Decay**: Linear decay over a 24-hour window. Items older than 24 hours receive a recency score of 0.

$$\text{Priority Score} = (\text{Type Weight} \times 2) + (\text{Recency Score} \times 5)$$

$$\text{Recency Score} = \max\left(0, 1 - \frac{\text{Hours Ago}}{24}\right)$$

$$\text{Hours Ago} = \frac{\text{Current Time} - \text{Notification Timestamp}}{3,600,000}$$

---

## 4. Notification Ranking & Top N Selection Strategy

Rather than sorting the entire array of notifications in $O(M \log M)$ time, we use a **Min-Heap** of fixed capacity $N$.

### Min-Heap Design & Logic
- **Heap Capacity**: Configurable ($10$, $15$, or $20$).
- **Insertion Strategy**:
  - If the heap size is less than $N$, push the notification onto the heap.
  - If the heap is full, compare the priority score of the incoming notification against the minimum element (the root of the heap).
  - If the incoming notification's score is higher than the root, replace the root with the new notification and bubble it down.
  - If the score is lower, discard it.
- **Complexity**: Inserting into a heap of size $N$ takes $O(\log N)$ time. For $M$ notifications, the overall selection complexity is $O(M \log N)$. Since $N \le 20$, $\log N$ is small (bounded by $4.32$ operations), making this operation close to linear: $O(M)$.

---

## 5. Complexity Analysis

| Stage / Operation | Space Complexity | Time Complexity | Notes |
| :--- | :--- | :--- | :--- |
| **All Notifications View** | $O(1)$ extra | $O(M)$ | Straightforward paging & slice |
| **Scoring Calculations** | $O(M)$ | $O(M)$ | Linear pass over fetched dataset |
| **Priority Ranking (Min-Heap)** | $O(N)$ | $O(M \log N)$ | Keeps only top $N$ items in memory |
| **Complete Pipeline** | $O(M)$ | $O(M \log N)$ | Highly performant for web client |

---

## 6. Scalability Plan
1. **Server-Side Scoring**: For production, calculations should occur in database queries (e.g. PostgreSQL indexed query with decay function) rather than client memory.
2. **WebSocket Integration**: Push new events directly to the client instead of polling, inserting them into a local min-heap structure reactively.
3. **Batch Heapifying**: Rebuild the heap only when page/view filters change or large batches of updates arrive.

---

## 7. Logging Integration Strategy
To enable observability and automated performance scoring, the **Logging Middleware** records key events:
- **`api` package**: Records when API fetches are initiated, succeed, or fail (including HTTP error details).
- **`utils` package**: Tracks the start/completion of priority heap scoring and malformed data diagnostics.
- **`page` / `component` packages**: Tracks component mounts, route navigation, filter adjustments, and state transitions (e.g., marking notifications as read).
