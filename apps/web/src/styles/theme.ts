import { createTheme } from '@mui/material/styles';
import type { ColorPaletteId, ResolvedThemeMode } from '@preppilot/shared-types';
import { getPaletteTokens } from './colors';

export const createPrepPilotTheme = (
  mode: ResolvedThemeMode,
  paletteId: ColorPaletteId = 'forest-green',
) => {
  const t = getPaletteTokens(paletteId, mode);

  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.emerald,
        dark: t.emeraldHover,
        contrastText: t.emeraldText,
      },
      secondary: {
        main: t.sidebarBg,
        contrastText: t.sidebarText,
      },
      warning: {
        main: t.gold,
      },
      error: {
        main: t.danger,
      },
      background: {
        default: t.canvas,
        paper: t.surface,
      },
      divider: t.border,
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: t.textTertiary,
      },
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
      h1: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontSize: '1rem', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            colorScheme: mode,
            '--pp-sidebar-bg': t.sidebarBg,
            '--pp-sidebar-hover': t.sidebarHover,
            '--pp-sidebar-active-bg': t.sidebarActiveBg,
            '--pp-sidebar-active-gradient': t.sidebarActiveGradient,
            '--pp-sidebar-active-bar': t.sidebarActiveBar,
            '--pp-sidebar-border': t.sidebarBorder,
            '--pp-sidebar-text': t.sidebarText,
            '--pp-sidebar-text-muted': t.sidebarTextMuted,
            '--pp-sidebar-active-text': t.sidebarActiveText,
            '--pp-bg-canvas': t.canvas,
            '--pp-bg-surface': t.surface,
            '--pp-bg-subtle': t.subtle,
            '--pp-bg-icon-tint': t.iconTint,
            '--pp-icon-kpi': t.iconKpi,
            '--pp-bg-skeleton': t.skeleton,
            '--pp-border-default': t.border,
            '--pp-border-strong': t.borderStrong,
            '--pp-text-primary': t.textPrimary,
            '--pp-text-secondary': t.textSecondary,
            '--pp-text-tertiary': t.textTertiary,
            '--pp-accent-emerald': t.emerald,
            '--pp-accent-emerald-hover': t.emeraldHover,
            '--pp-accent-emerald-text': t.emeraldText,
            '--pp-accent-gold': t.gold,
            '--pp-accent-gold-bg': t.goldBg,
            '--pp-code-bg': t.codeBg,
            '--pp-code-border': t.codeBorder,
            '--pp-code-text': t.codeText,
            '--pp-inline-code-bg': t.inlineCodeBg,
            '--pp-inline-code-text': t.inlineCodeText,
            '--pp-status-success-bg': t.successBg,
            '--pp-status-success-text': t.successText,
            '--pp-status-success-border': t.successBorder,
            '--pp-status-warning-bg': t.warningBg,
            '--pp-status-warning-text': t.warningText,
            '--pp-status-warning-border': t.warningBorder,
            '--pp-status-danger-bg': t.dangerBg,
            '--pp-status-danger-text': t.dangerText,
            '--pp-status-danger-border': t.dangerBorder,
            '--pp-status-info-bg': t.infoBg,
            '--pp-status-info-text': t.infoText,
            '--pp-status-info-border': t.infoBorder,
            '--pp-chart-series-1': t.chart1,
            '--pp-chart-series-2': t.chart2,
            '--pp-chart-series-3': t.chart3,
            '--pp-chart-series-4': t.chart4,
            '--pp-chart-series-5': t.chart5,
            '--pp-chart-area-top': t.chartAreaTop,
            '--pp-chart-area-bottom': t.chartAreaBottom,
            '--pp-chart-grid': t.chartGrid,
            '--pp-progress-track': t.progressTrack,
            '--pp-focus-ring': t.emerald,
            '--pp-shadow-card': t.cardShadow,
            '--pp-shadow-popover': t.popoverShadow,
            '--pp-shadow-spotlight': t.spotlightShadow,
            '--pp-backdrop-auth': t.backdropAuth,
          },
          body: {
            backgroundColor: t.canvas,
            color: t.textPrimary,
            margin: 0,
          },
          '*:focus-visible': {
            outline: `2px solid ${t.emerald}`,
            outlineOffset: '2px',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
            },
          },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 16,
            border: `1px solid ${t.border}`,
            backgroundColor: t.surface,
            boxShadow: t.cardShadow,
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            border: `1px solid ${t.border}`,
            boxShadow: t.popoverShadow,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            border: `1px solid ${t.border}`,
            boxShadow: t.popoverShadow,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10 },
          outlined: {
            borderColor: t.borderStrong,
            color: t.textPrimary,
            backgroundColor: t.surface,
            '&:hover': {
              borderColor: t.emerald,
              backgroundColor: t.subtle,
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: t.surface,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: t.borderStrong,
            },
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: { backgroundColor: t.skeleton },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, fontSize: '0.75rem' },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            backgroundColor: t.subtle,
            color: t.textSecondary,
            fontWeight: 600,
            fontSize: '0.75rem',
            borderBottom: `1px solid ${t.border}`,
          },
          body: {
            borderBottom: `1px solid ${t.border}`,
            fontSize: '0.875rem',
            color: t.textPrimary,
          },
        },
      },
    },
  });
};
