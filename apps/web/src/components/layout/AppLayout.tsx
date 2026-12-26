import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/interviews')) return 'Interview Prep';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/revision')) return 'Revision Center';
  if (pathname.startsWith('/calendar')) return 'Study Calendar';
  if (pathname.startsWith('/practice/')) return 'Problem Workspace';
  if (pathname.startsWith('/practice')) return 'Coding Practice';
  if (pathname.startsWith('/ide')) return 'Online IDE';
  if (pathname.startsWith('/notes/')) return 'Edit Note';
  if (pathname.startsWith('/notes')) return 'My Notes';
  if (pathname.startsWith('/learn/')) return 'Topic Learning';
  if (pathname.startsWith('/roadmaps/')) return 'Roadmap Detail';
  if (pathname.startsWith('/roadmaps')) return 'Learning Roadmaps';
  if (pathname.startsWith('/settings')) return 'Settings';
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  return 'Prepio';
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--pp-bg-canvas)',
      }}
    >
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar
          title={getPageTitle(location.pathname)}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 3 }, pb: 4, pt: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
