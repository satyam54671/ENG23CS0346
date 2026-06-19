import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Button,
  Badge,
  TextField
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import InboxIcon from '@mui/icons-material/Inbox';
import BarChartIcon from '@mui/icons-material/BarChart';

import { useNotifications } from '../hooks/useNotifications';
import { useViewedNotifications } from '../hooks/useViewedNotifications';
import { Log } from '../utils/logger';

const drawerWidth = 240;

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Load notifications to calculate global unread badge count
  const { notifications } = useNotifications({ page: 1, limit: 100, type: 'All' });
  const { viewedIds } = useViewedNotifications();

  const [tokenInput, setTokenInput] = useState(localStorage.getItem('auth_token') || '');

  // Log route load and changes
  useEffect(() => {
    Log('Layout', 'info', 'middleware', `Route loaded/changed: ${location.pathname}`).catch(() => {});
  }, [location.pathname]);

  const handleTokenSave = () => {
    localStorage.setItem('auth_token', tokenInput.trim());
    Log('Layout', 'info', 'auth', 'Bearer token updated and saved in localStorage').catch(() => {});
    window.location.reload(); // Reload page to fetch with new credentials
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const unreadCount = notifications.filter(n => !viewedIds.has(n.ID)).length;

  const navItems = [
    { 
      text: 'Notifications', 
      path: '/notifications', 
      icon: <NotificationsIcon />, 
      badge: unreadCount 
    },
    { 
      text: 'Priority Inbox', 
      path: '/priority', 
      icon: <InboxIcon />, 
      badge: 0 // Priority page has its own inner badges
    },
    { 
      text: 'Analytics', 
      path: '/analytics', 
      icon: <BarChartIcon />, 
      badge: 0 
    }
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <Typography variant="h6" sx={{ my: 2, fontWeight: 800, color: 'primary.main' }}>
        AffordMed Dashboard
      </Typography>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => navigate(item.path)}
              selected={location.pathname === item.path}
            >
              <ListItemIcon>
                {item.badge > 0 ? (
                  <Badge badgeContent={item.badge} color="error">
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.50' }}>
      <CssBaseline />
      <AppBar component="nav" position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', fontWeight: 800, letterSpacing: 0.5 }}
          >
            AffordMed Evaluation
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TextField
              size="small"
              placeholder="Bearer Token"
              variant="outlined"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              sx={{
                bgcolor: 'background.paper',
                borderRadius: 1.5,
                width: { xs: 120, sm: 160 },
                '& .MuiInputBase-input': { py: 0.75, px: 1.5, fontSize: '0.85rem' }
              }}
            />
            <Button
              variant="contained"
              color="secondary"
              size="small"
              onClick={handleTokenSave}
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 1.5 }}
            >
              Save
            </Button>
          </Box>
          
          <Box sx={{ display: { xs: 'none', sm: 'block' }, ml: 2 }}>
            {navItems.map((item) => (
              <Button
                key={item.text}
                color="inherit"
                onClick={() => navigate(item.path)}
                startIcon={
                  item.badge > 0 ? (
                    <Badge badgeContent={item.badge} color="error" variant="dot">
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )
                }
                sx={{
                  mx: 1,
                  textTransform: 'none',
                  borderBottom: location.pathname === item.path ? '2px solid white' : 'none',
                  borderRadius: 0,
                  pb: 0.5,
                  fontWeight: location.pathname === item.path ? 700 : 500
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>
      <nav>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
      </nav>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
