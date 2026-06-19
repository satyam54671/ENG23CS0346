export type NotificationType = 'Placement' | 'Result' | 'Event';

export interface Notification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string;
  score?: number;
  read?: boolean;
}

export interface NotificationsResponse {
  notifications: Notification[];
  total?: number;
  totalPages?: number;
}

export interface LogPayload {
  stack?: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  packageName: string;
  message: string;
  timestamp: string;
}
