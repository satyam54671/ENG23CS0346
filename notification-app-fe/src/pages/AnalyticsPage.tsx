import { Box, Typography, Divider, Alert } from '@mui/material';

export function AnalyticsPage() {
  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: 2, py: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Analytics
      </Typography>
      <Divider sx={{ mb: 3 }} />
      <Alert severity="info">
        Notification metrics and logs analysis will be displayed here.
      </Alert>
    </Box>
  );
}
