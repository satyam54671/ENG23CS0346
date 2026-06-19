import { useState, useEffect } from "react";
import {
  Alert,
  Badge,
  Box,
  CircularProgress,
  Divider,
  Pagination,
  Stack,
  Typography,
  Card,
  CardContent,
  Chip,
  FormControl,
  Select,
  MenuItem,
  InputLabel
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";
import { useViewedNotifications } from "../hooks/useViewedNotifications";
import { Log } from "../utils/logger";

const typeColors: Record<string, "primary" | "secondary" | "success" | "warning" | "default"> = {
  Placement: "warning",
  Result: "success",
  Event: "primary",
};

export function NotificationsPage() {
  const [filter, setFilter] = useState<string>("All");
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);

  const { notifications, totalPages, loading, error } = useNotifications({
    page,
    limit,
    type: filter,
  });

  const { viewedIds, markAsViewed } = useViewedNotifications();

  // Log page mount and unmount
  useEffect(() => {
    Log('NotificationsPage', 'info', 'page', 'NotificationsPage mounted').catch(() => {});
    return () => {
      Log('NotificationsPage', 'info', 'page', 'NotificationsPage unmounted').catch(() => {});
    };
  }, []);

  const handleFilterChange = (newFilter: string) => {
    Log('NotificationsPage', 'info', 'page', `Filter changed from ${filter} to ${newFilter}`).catch(() => {});
    setFilter(newFilter);
    setPage(1);
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, newPage: number) => {
    Log('NotificationsPage', 'info', 'page', `Pagination changed from ${page} to ${newPage}`).catch(() => {});
    setPage(newPage);
  };

  const handleLimitChange = (event: any) => {
    const newLimit = Number(event.target.value);
    Log('NotificationsPage', 'info', 'page', `Page limit changed from ${limit} to ${newLimit}`).catch(() => {});
    setLimit(newLimit);
    setPage(1);
  };

  const handleCardClick = (id: string) => {
    markAsViewed(id);
  };

  // Compute unread count in current view
  const unreadCount = notifications.filter(n => !viewedIds.has(n.ID)).length;

  return (
    <Box sx={{ maxWidth: 720, mx: "auto", px: { xs: 1, sm: 2 }, py: 4 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <NotificationsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          </Badge>
          <Typography variant="h4" fontWeight={800} color="text.primary">
            Notifications
          </Typography>
        </Stack>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="limit-select-label">Per Page</InputLabel>
          <Select
            labelId="limit-select-label"
            value={limit}
            label="Per Page"
            onChange={handleLimitChange}
            sx={{ borderRadius: 2 }}
          >
            <MenuItem value={5}>5 per page</MenuItem>
            <MenuItem value={10}>10 per page</MenuItem>
            <MenuItem value={20}>20 per page</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ marginBottom: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress size={48} />
        </Box>
      )}

      {!loading && error && (
        <Alert 
          severity="error" 
          icon={<ErrorOutlineIcon />} 
          sx={{ borderRadius: 2 }}
        >
          Failed to load notifications: {error}
        </Alert>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Alert 
          severity="info" 
          icon={<InfoOutlinedIcon />} 
          sx={{ borderRadius: 2 }}
        >
          No notifications found in this category.
        </Alert>
      )}

      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={2}>
          {notifications.map((n) => {
            const isRead = viewedIds.has(n.ID);
            return (
              <Card
                key={n.ID}
                onClick={() => handleCardClick(n.ID)}
                sx={{
                  cursor: "pointer",
                  borderRadius: 3,
                  transition: "all 0.2s ease-in-out",
                  borderLeft: isRead ? "6px solid #e0e0e0" : "6px solid #1976d2",
                  backgroundColor: isRead ? "action.hover" : "background.paper",
                  boxShadow: isRead ? 0 : 2,
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label={n.Type}
                        size="small"
                        color={typeColors[n.Type] || "default"}
                        sx={{ fontWeight: 600, borderRadius: 1.5 }}
                      />
                      {!isRead && (
                        <Chip
                          label="NEW"
                          size="small"
                          color="error"
                          sx={{ height: 20, fontSize: "0.65rem", fontWeight: 800, borderRadius: 1 }}
                        />
                      )}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      {new Date(n.Timestamp.replace(" ", "T")).toLocaleString()}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    color={isRead ? "text.secondary" : "text.primary"}
                    sx={{
                      fontWeight: isRead ? 400 : 600,
                      wordBreak: "break-word"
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

      {!loading && !error && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
            size="medium"
          />
        </Box>
      )}
    </Box>
  );
}
