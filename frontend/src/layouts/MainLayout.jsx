import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Popover,
  Card,
  CardContent,
  Button
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Assignment as RFQIcon,
  Compare as CompareIcon,
  FactCheck as ApprovalIcon,
  ReceiptLong as POIcon,
  Description as InvoiceIcon,
  History as LogIcon,
  Notifications as NotificationIcon,
  Logout as LogoutIcon,
  Circle as CircleIcon
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';

const drawerWidth = 260;

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { notifications, markAsRead } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [openSidebar, setOpenSidebar] = useState(true);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [anchorElNotif, setAnchorElNotif] = useState(null);

  const toggleSidebar = () => setOpenSidebar(!openSidebar);

  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorElUser(null);

  const handleOpenNotifMenu = (event) => setAnchorElNotif(event.currentTarget);
  const handleCloseNotifMenu = () => setAnchorElNotif(null);

  const handleLogout = async () => {
    handleCloseUserMenu();
    await logout();
    navigate('/login');
  };

  const handleMarkAllRead = () => {
    markAsRead();
  };

  // Filter links by role
  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['Admin', 'Procurement Officer', 'Manager', 'Vendor'] },
    { text: 'Vendors', icon: <PeopleIcon />, path: '/vendors', roles: ['Admin', 'Procurement Officer', 'Manager'] },
    { text: 'RFQs', icon: <RFQIcon />, path: '/rfqs', roles: ['Admin', 'Procurement Officer', 'Manager', 'Vendor'] },
    { text: 'Purchase Orders', icon: <POIcon />, path: '/purchase-orders', roles: ['Admin', 'Procurement Officer', 'Manager', 'Vendor'] },
    { text: 'Invoices', icon: <InvoiceIcon />, path: '/invoices', roles: ['Admin', 'Procurement Officer', 'Manager', 'Vendor'] },
    { text: 'Approvals', icon: <ApprovalIcon />, path: '/approvals', roles: ['Admin', 'Manager'] },
    { text: 'Audit Logs', icon: <LogIcon />, path: '/logs', roles: ['Admin'] }
  ];

  const filteredItems = menuItems.filter((item) => item.roles.includes(user?.role));

  // Initials-based avatar fallback
  const getAvatarInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      
      {/* AppBar (Glassmorphic design) */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          transition: (theme) =>
            theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen
            }),
          ...(openSidebar && {
            marginLeft: `${drawerWidth}px`,
            width: `calc(100% - ${drawerWidth}px)`,
            transition: (theme) =>
              theme.transitions.create(['width', 'margin'], {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen
              })
          }),
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #E2E8F0',
          color: 'text.primary'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              aria-label="toggle drawer"
              onClick={toggleSidebar}
              edge="start"
              sx={{ marginRight: 2 }}
            >
              {openSidebar ? <ChevronLeftIcon /> : <MenuIcon />}
            </IconButton>
            <Typography variant="h5" noWrap component="div" sx={{ fontWeight: 700, letterSpacing: '-0.025em' }}>
              VendorBridge
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            
            {/* Real-time notifications bell */}
            <IconButton color="inherit" onClick={handleOpenNotifMenu}>
              <Badge badgeContent={unreadCount} color="primary">
                <NotificationIcon />
              </Badge>
            </IconButton>

            {/* Notification Popover Drawer */}
            <Popover
              open={Boolean(anchorElNotif)}
              anchorEl={anchorElNotif}
              onClose={handleCloseNotifMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{ sx: { width: 350, maxHeight: 450, borderRadius: 3, mt: 1 } }}
            >
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0' }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>Notifications</Typography>
                {unreadCount > 0 && (
                  <Button size="small" onClick={handleMarkAllRead} sx={{ fontSize: '0.75rem' }}>
                    Mark all read
                  </Button>
                )}
              </Box>
              <List sx={{ p: 0, overflowY: 'auto', maxHeight: 350 }}>
                {notifications.length === 0 ? (
                  <Typography variant="body2" sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                    No notifications yet.
                  </Typography>
                ) : (
                  notifications.map((notif) => (
                    <ListItem key={notif._id} disablePadding divider sx={{ bgcolor: notif.isRead ? 'transparent' : 'rgba(107, 70, 193, 0.03)' }}>
                      <ListItemButton>
                        <ListItemIcon sx={{ minWidth: 30 }}>
                          <CircleIcon sx={{ fontSize: 10, color: notif.isRead ? 'action.disabled' : 'primary.main' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={<Typography variant="h6" color="text.primary">{notif.title}</Typography>}
                          secondary={<Typography variant="body2" color="text.secondary">{notif.message}</Typography>}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))
                )}
              </List>
            </Popover>

            <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center' }} />

            {/* User Profile dropdown */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }} onClick={handleOpenUserMenu}>
              <Avatar
                src={user?.profilePic}
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'primary.main',
                  fontSize: '0.9rem',
                  fontWeight: 600
                }}
              >
                {getAvatarInitials(user?.name)}
              </Avatar>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 600 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" display="block" sx={{ color: 'text.secondary', mt: -0.5 }}>
                  {user?.role}
                </Typography>
              </Box>
            </Box>

            <Menu
              anchorEl={anchorElUser}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { width: 180, borderRadius: 2, mt: 1, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)' } }}
            >
              <MenuItem onClick={handleCloseUserMenu} component={Link} to="/dashboard">
                Profile Dashboard
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" sx={{ color: 'error.main' }} />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Responsive Drawer/Sidebar */}
      <Drawer
        variant="permanent"
        open={openSidebar}
        sx={{
          width: openSidebar ? drawerWidth : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid #E2E8F0',
            background: '#1A202C', // Deep dark black sidebar
            color: '#FFFFFF',
            ...(!openSidebar && {
              overflowX: 'hidden',
              width: 0,
              display: 'none'
            })
          }
        }}
      >
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.light', letterSpacing: '-0.02em' }}>
            Vendor<span style={{ color: 'white' }}>Bridge</span>
          </Typography>
        </Toolbar>
        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />
        <List sx={{ px: 1, py: 2 }}>
          {filteredItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  sx={{
                    borderRadius: 2,
                    bgcolor: isActive ? 'primary.main' : 'transparent',
                    color: isActive ? 'white' : 'rgba(255, 255, 255, 0.7)',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      bgcolor: isActive ? 'primary.main' : 'rgba(255, 255, 255, 0.05)',
                      color: 'white'
                    }
                  }}
                >
                  <ListItemIcon sx={{ color: isActive ? 'white' : 'rgba(255, 255, 255, 0.6)', minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isActive ? 600 : 500 }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Drawer>

      {/* Main Content Pane */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 4 },
          width: openSidebar ? `calc(100% - ${drawerWidth}px)` : '100%',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Toolbar />
        <Box sx={{ flexGrow: 1 }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
