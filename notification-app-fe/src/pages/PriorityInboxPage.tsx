import { Box, Typography, Divider, Alert } from '@mui/material';

export function PriorityInboxPage() {
  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: 2, py: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Priority Inbox
      </Typography>
      <Divider sx={{ mb: 3 }} />
      <Alert severity="info">
        This is the Priority Inbox. The Stage 1 Heap Scoring Algorithm will be implemented here.
      </Alert>
    </Box>
  );
}
