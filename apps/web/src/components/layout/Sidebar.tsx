import { useState } from 'react';
import {
  Box,
  Collapse,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Code2,
  Home,
  LogOut,
  MessageSquare,
  RefreshCw,
  Settings,
  StickyNote,
  Terminal,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../app/store/authStore';
import { snackbar } from '../../app/store/snackbarStore';
import { authApi } from '../../services/authApi';

export const SIDEBAR_WIDTH = 244;
export const SIDEBAR_INSET = 12;

export interface SidebarNavItem {
  label: string;
  to?: string;
  icon: typeof Home;
  children?: Array<{ label: string; to: string }>;
}

const MAIN_MENU: SidebarNavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'Learning Roadmaps', to: '/roadmaps', icon: BookOpen },
  { label: 'Study Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Coding Practice', to: '/practice', icon: Code2 },
  { label: 'Online IDE', to: '/ide', icon: Terminal },
  { label: 'My Notes', to: '/notes', icon: StickyNote },
  { label: 'Revision Center', to: '/revision', icon: RefreshCw },
  { label: 'Interviews', to: '/interviews', icon: MessageSquare },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
];

const ACCOUNT_MENU: SidebarNavItem[] = [
  { label: 'Settings', to: '/settings', icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const clearSession = useAuthStore((s) => s.clearSession);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless of server response
    } finally {
      clearSession();
      snackbar.info('Signed out');
      onNavigate?.();
      navigate('/login', { replace: true });
    }
  };

  const itemBaseSx = {
    position: 'relative' as const,
    height: 40,
    pl: 2.5,
    pr: 2,
    mb: 0.25,
    borderRadius: 0,
    color: 'var(--pp-sidebar-text)',
    transition: 'background 150ms ease, color 150ms ease',
    '& .MuiListItemIcon-root': {
      minWidth: 32,
      color: 'var(--pp-sidebar-text)',
    },
    '&:hover': {
      backgroundColor: 'var(--pp-sidebar-hover)',
    },
    '&.active': {
      background: 'var(--pp-sidebar-active-gradient)',
      color: 'var(--pp-sidebar-active-text)',
      '&::before': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: 'var(--pp-sidebar-active-bar)',
        borderTopRightRadius: 4,
        borderBottomRightRadius: 4,
      },
      '& .MuiListItemIcon-root': {
        color: 'var(--pp-sidebar-active-text)',
      },
      '& .MuiListItemText-primary': {
        fontWeight: 600,
      },
    },
  };

  const renderItem = (item: SidebarNavItem) => {
    const Icon = item.icon;
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const isGroupOpen = Boolean(expanded[item.label]);
    const isChildActive = Boolean(
      item.children?.some((child) => location.pathname.startsWith(child.to)),
    );

    if (hasChildren) {
      return (
        <Box key={item.label}>
          <ListItemButton
            onClick={() => toggleGroup(item.label)}
            className={isChildActive ? 'active' : undefined}
            aria-expanded={isGroupOpen}
            sx={itemBaseSx}
          >
            <ListItemIcon>
              <Icon size={18} strokeWidth={1.75} />
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500 }}
            />
            <ChevronDown
              size={15}
              style={{
                transform: isGroupOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 150ms ease',
                opacity: 0.85,
              }}
            />
          </ListItemButton>
          <Collapse in={isGroupOpen} timeout="auto" unmountOnExit>
            <List disablePadding>
              {item.children!.map((child) => (
                <ListItemButton
                  key={child.to}
                  component={NavLink}
                  to={child.to}
                  onClick={onNavigate}
                  sx={{
                    ...itemBaseSx,
                    height: 34,
                    pl: 6.5,
                    fontSize: '0.81rem',
                    opacity: 0.92,
                  }}
                >
                  <ListItemText
                    primary={child.label}
                    primaryTypographyProps={{ fontSize: '0.81rem', fontWeight: 500 }}
                  />
                </ListItemButton>
              ))}
            </List>
          </Collapse>
        </Box>
      );
    }

    return (
      <ListItemButton
        key={item.to}
        component={NavLink}
        to={item.to!}
        onClick={onNavigate}
        sx={itemBaseSx}
      >
        <ListItemIcon>
          <Icon size={18} strokeWidth={1.75} />
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500 }}
        />
      </ListItemButton>
    );
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--pp-sidebar-bg)',
        color: 'var(--pp-sidebar-text)',
        pt: 2.25,
        pb: 1.75,
        overflow: 'hidden',
      }}
    >
      {/* Brand Header (pinned, centered) */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        sx={{ px: 2.5, pt: 1.25, pb: 1.25, mb: 2, flexShrink: 0 }}
      >
        <Box
          component="img"
          src="/prepio-logo-white.png"
          alt="Prepio — Learn, Practice, Excel"
          sx={{
            width: 148,
            maxWidth: '100%',
            height: 'auto',
            display: 'block',
          }}
        />
      </Stack>

      {/* Main Menu (scrollable center section only) */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--pp-sidebar-border) transparent',
          '&::-webkit-scrollbar': {
            width: 5,
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'var(--pp-sidebar-border)',
            borderRadius: 999,
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: 'var(--pp-sidebar-text-muted)',
          },
        }}
      >
        <Typography
          sx={{
            px: 2.5,
            mb: 0.75,
            fontSize: '0.72rem',
            fontWeight: 600,
            color: 'var(--pp-sidebar-text-muted)',
          }}
        >
          Main Menu
        </Typography>
        <List disablePadding>{MAIN_MENU.map(renderItem)}</List>
      </Box>

      {/* Account / Help Footer (pinned) */}
      <Box sx={{ flexShrink: 0, pt: 1.5, borderTop: '1px solid var(--pp-sidebar-border)' }}>
        <Typography
          sx={{
            px: 2.5,
            mb: 0.75,
            fontSize: '0.72rem',
            fontWeight: 600,
            color: 'var(--pp-sidebar-text-muted)',
          }}
        >
          Account
        </Typography>
        <List disablePadding>
          {ACCOUNT_MENU.map(renderItem)}
          <ListItemButton onClick={handleLogout} sx={itemBaseSx}>
            <ListItemIcon>
              <LogOut size={18} strokeWidth={1.75} />
            </ListItemIcon>
            <ListItemText
              primary="Log Out"
              primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500 }}
            />
          </ListItemButton>
        </List>
      </Box>
    </Box>
  );
}

export function Sidebar({
  mobileOpen,
  onMobileClose,
}: {
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  return (
    <Box
      component="nav"
      aria-label="Primary navigation"
      sx={{
        width: { lg: SIDEBAR_WIDTH + SIDEBAR_INSET },
        flexShrink: { lg: 0 },
      }}
    >
      {/* Mobile temporary drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: 264,
            border: 'none',
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>

      {/* Desktop floating rounded forest-green panel (matches reference) */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            height: `calc(100vh - ${SIDEBAR_INSET * 2}px)`,
            top: SIDEBAR_INSET,
            left: SIDEBAR_INSET,
            borderRadius: '16px',
            border: '1px solid var(--pp-border-default)',
            boxShadow: 'var(--pp-shadow-spotlight)',
            overflow: 'hidden',
            boxSizing: 'border-box',
          },
        }}
      >
        <SidebarContent />
      </Drawer>
    </Box>
  );
}
