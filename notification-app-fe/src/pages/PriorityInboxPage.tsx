import { useState, useEffect } from 'react';
import {
  Alert,
  Badge,
  Box,
  CircularProgress,
  Divider,
  Stack,
  Typography,
  Card,
  CardContent,
  Chip,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  SelectChangeEvent
} from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';
import StarIcon from '@mui/icons-material/Star';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { NotificationFilter } from '../components/NotificationFilter';
import { usePriorityNotifications } from '../hooks/usePriorityNotifications';
import { useViewedNotifications } from '../hooks/useViewedNotifications';
import { Log } from '../utils/logger';

const typeColors: Record<string, 'primary' | 'secondary' | 'success' | 'warning' | 'default'> = {
  Placement: 'warning',
  Result: 'success',
  Event: 'primary',
};

export function PriorityInboxPage() {
  const [capacity, setCapacity] = useState<number>(10);
  const [filter, setFilter] = useState<string>('All');

  const { notifications, loading, error } = usePriorityNotifications({
    capacity,
    type: filter,
  });

  const { viewedIds, markAsViewed } = useViewedNotifications();

  // Log page mount/unmount
  useEffect(() => {
    Log('PriorityInboxPage', 'info', 'page', 'PriorityInboxPage mounted').catch(() => {});
    return () => {
      Log('PriorityInboxPage', 'info', 'page', 'PriorityInboxPage unmounted').catch(() => {});
    };
  }, []);

  const handleCapacityChange = (event: SelectChangeEvent<number>) => {
    const val = Number(event.target.value);
    Log('PriorityInboxPage', 'info', 'page', `Capacity changed from ${capacity} to ${val}`).catch(() => {});
    setCapacity(val);
  };

  const handleFilterChange = (newFilter: string) => {
    Log('PriorityInboxPage', 'info', 'page', `Filter changed from ${filter} to ${newFilter}`).catch(() => {});
    setFilter(newFilter);
  };

  const handleCardClick = (id: string) => {
    markAsViewed(id);
  };

  const unreadCount = notifications.filter(n => !viewedIds.has(n.ID)).length;

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: { xs: 1, sm: 2 }, py: 4 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <InboxIcon sx={{ fontSize: 32, color: 'warning.main' }} />
          </Badge>
          <Typography variant="h4" fontWeight={800} color="text.primary">
            Priority Inbox
          </Typography>
        </Stack>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="capacity-select-label">Show Top</InputLabel>
          <Select
            labelId="capacity-select-label"
            value={capacity}
            label="Show Top"
            onChange={handleCapacityChange}
            sx={{ borderRadius: 2 }}
          >
            <MenuItem value={10}>Top 10</MenuItem>
            <MenuItem value={15}>Top 15</MenuItem>
            <MenuItem value={20}>Top 20</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ marginBottom: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress size={48} color="warning" />
        </Box>
      )}

      {!loading && error && (
        <Alert 
          severity="error" 
          icon={<ErrorOutlineIcon />} 
          sx={{ borderRadius: 2 }}
        >
          Failed to compute priority inbox: {error}
        </Alert>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Alert 
          severity="info" 
          icon={<InfoOutlinedIcon />} 
          sx={{ borderRadius: 2 }}
        >
          No priority items found.
        </Alert>
      )}

      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={2}>
          {notifications.map((n, idx) => {
            const isRead = viewedIds.has(n.ID);
            return (
              <Card
                key={n.ID}
                onClick={() => handleCardClick(n.ID)}
                sx={{
                  cursor: 'pointer',
                  borderRadius: 3,
                  transition: 'all 0.2s ease-in-out',
                  // Highlight priority elements with an elegant gold color left border
                  borderLeft: isRead ? '6px solid #e0d0a0' : '6px solid #f39c12',
                  backgroundColor: isRead ? 'action.hover' : 'background.paper',
                  boxShadow: isRead ? 0 : 3,
                  position: 'relative',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 5,
                  },
                }}
              >
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5} flexWrap="wrap" gap={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label={`#${idx + 1}`}
                        size="small"
                        sx={{ fontWeight: 800, backgroundColor: 'amber.light', color: 'orange', borderRadius: 1.5 }}
                      />
                      <Chip
                        label={n.Type}
                        size="small"
                        color={typeColors[n.Type] || 'default'}
                        sx={{ fontWeight: 600, borderRadius: 1.5 }}
                      />
                      {!isRead && (
                        <Chip
                          label="NEW"
                          size="small"
                          color="error"
                          sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, borderRadius: 1 }}
                        />
                      )}
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        icon={<StarIcon sx={{ fontSize: '1rem', color: '#f39c12 !important' }} />}
                        label={`Score: ${n.score.toFixed(3)}`}
                        size="small"
                        variant="outlined"
                        sx={{ 
                          fontWeight: 700, 
                          color: '#d35400', 
                          borderColor: '#f39c12',
                          borderRadius: 2
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" fontWeight={500}>
                        {new Date(n.Timestamp.replace(' ', 'T')).toLocaleString()}
                      </Typography>
                    </Stack>
                  </Stack>
                  <Typography
                    variant="body1"
                    color={isRead ? 'text.secondary' : 'text.primary'}
                    sx={{
                      fontWeight: isRead ? 400 : 600,
                      wordBreak: 'break-word'
                    }}
                  >
                    {n.Message}
                  </Typography>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
