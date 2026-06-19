import { Card, CardContent, Typography } from '@mui/material';
import { Notification } from '../types';

interface NotificationCardProps {
  notification: Notification;
}

export function NotificationCard({ notification }: NotificationCardProps) {
  return (
    <Card variant="outlined" sx={{ mb: 1.5 }}>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary">
          {notification.Type} — {notification.Timestamp}
        </Typography>
        <Typography variant="body1">
          {notification.Message}
        </Typography>
      </CardContent>
    </Card>
  );
}
