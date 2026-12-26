import { useEffect, useMemo, type ReactNode } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { GlobalSnackbar } from '../../components/common/GlobalSnackbar';
import { createPrepPilotTheme } from '../../styles/theme';
import { useThemeStore } from '../store/themeStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const syncSystemMode = useThemeStore((s) => s.syncSystemMode);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => syncSystemMode();
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [syncSystemMode]);

  const theme = useMemo(
    () => createPrepPilotTheme(resolvedMode, colorPalette),
    [resolvedMode, colorPalette],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>{children}</BrowserRouter>
        <GlobalSnackbar />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
