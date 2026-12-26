import { useEffect, useState, type MouseEvent } from 'react';
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  ChevronDown,
  LogOut,
  Menu as MenuIcon,
  Moon,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../app/store/authStore';
import { snackbar } from '../../app/store/snackbarStore';
import { useThemeStore } from '../../app/store/themeStore';
import { authApi, usersApi } from '../../services/authApi';
import { GlobalSearchDialog } from './GlobalSearchDialog';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function TopBar({
  title,
  onOpenMobileNav,
}: {
  title: string;
  onOpenMobileNav: () => void;
}) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const workspace = useAuthStore((s) => s.workspace);
  const clearSession = useAuthStore((s) => s.clearSession);
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const toggleMode = useThemeStore((s) => s.toggleMode);

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuOpen = Boolean(anchorEl);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleThemeToggle = () => {
    const nextMode = resolvedMode === 'dark' ? 'light' : 'dark';
    toggleMode();
    if (user) {
      void usersApi.updateSettings({ theme: nextMode }).catch(() => {
        // Keep local toggle applied if sync fails transiently
      });
    }
  };

  const handleOpenMenu = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleCloseMenu();
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless
    } finally {
      clearSession();
      snackbar.info('Signed out');
      navigate('/login', { replace: true });
    }
  };

  return (
    <Box
      component="header"
      sx={{
        height: 70,
        px: { xs: 2, md: 3 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        backgroundColor: 'var(--pp-bg-canvas)',
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
        <IconButton
          aria-label="Open navigation menu"
          onClick={onOpenMobileNav}
          sx={{
            display: { xs: 'inline-flex', lg: 'none' },
            border: '1px solid var(--pp-border-strong)',
            backgroundColor: 'var(--pp-bg-surface)',
          }}
        >
          <MenuIcon size={18} />
        </IconButton>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h1"
            noWrap
            sx={{ fontSize: { xs: '1.15rem', md: '1.35rem' }, fontWeight: 700 }}
          >
            {title}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box
          component="button"
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search Prepio (Ctrl+K)"
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 1,
            height: 40,
            px: 1.75,
            borderRadius: '9999px',
            border: '1px solid var(--pp-border-strong)',
            backgroundColor: 'var(--pp-bg-surface)',
            color: 'var(--pp-text-tertiary)',
            font: 'inherit',
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          <Search size={15} />
          <span>Search…</span>
          <Typography
            component="span"
            sx={{
              ml: 1,
              px: 0.75,
              py: 0.1,
              borderRadius: '6px',
              backgroundColor: 'var(--pp-bg-subtle)',
              fontSize: '0.7rem',
              fontWeight: 600,
            }}
          >
            Ctrl K
          </Typography>
        </Box>
        <Tooltip title={resolvedMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          <IconButton
            aria-label={resolvedMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={handleThemeToggle}
            sx={{
              width: 40,
              height: 40,
              border: '1px solid var(--pp-border-strong)',
              backgroundColor: 'var(--pp-bg-surface)',
            }}
          >
            {resolvedMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </IconButton>
        </Tooltip>

        {user && (
          <>
            <Box
              component="button"
              type="button"
              onClick={handleOpenMenu}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open account menu"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                py: 0.5,
                pl: 0.5,
                pr: 1.25,
                borderRadius: '9999px',
                border: '1px solid var(--pp-border-default)',
                backgroundColor: 'var(--pp-bg-surface)',
                color: 'var(--pp-text-primary)',
                cursor: 'pointer',
                font: 'inherit',
                transition: 'border-color 150ms ease',
                '&:hover': {
                  borderColor: 'var(--pp-border-strong)',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--pp-bg-icon-tint)',
                  color: 'var(--pp-icon-kpi)',
                }}
              >
                {getInitials(user.name)}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left', lineHeight: 1.2 }}>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }} noWrap>
                  {user.name}
                </Typography>
                <Typography sx={{ fontSize: '0.72rem', color: 'var(--pp-text-secondary)' }} noWrap>
                  {workspace?.name ?? user.email}
                </Typography>
              </Box>
              <ChevronDown size={15} />
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleCloseMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{ paper: { sx: { minWidth: 190, mt: 1 } } }}
            >
              <MenuItem
                onClick={() => {
                  handleCloseMenu();
                  navigate('/settings');
                }}
              >
                <ListItemIcon>
                  <Settings size={16} />
                </ListItemIcon>
                Settings
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogOut size={16} />
                </ListItemIcon>
                Log Out
              </MenuItem>
            </Menu>
          </>
        )}
      </Stack>
      <GlobalSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </Box>
  );
}
