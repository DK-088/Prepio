import { Alert, AlertTitle, IconButton, Snackbar, useMediaQuery, useTheme } from '@mui/material';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useSnackbarStore, type SnackbarSeverity } from '../../app/store/snackbarStore';

const SEVERITY_STYLE: Record<
  SnackbarSeverity,
  { bg: string; text: string; border: string; icon: typeof Info }
> = {
  success: {
    bg: 'var(--pp-status-success-bg)',
    text: 'var(--pp-status-success-text)',
    border: 'var(--pp-status-success-border)',
    icon: CheckCircle2,
  },
  error: {
    bg: 'var(--pp-status-danger-bg)',
    text: 'var(--pp-status-danger-text)',
    border: 'var(--pp-status-danger-border)',
    icon: AlertCircle,
  },
  warning: {
    bg: 'var(--pp-status-warning-bg)',
    text: 'var(--pp-status-warning-text)',
    border: 'var(--pp-status-warning-border)',
    icon: AlertTriangle,
  },
  info: {
    bg: 'var(--pp-status-info-bg)',
    text: 'var(--pp-status-info-text)',
    border: 'var(--pp-status-info-border)',
    icon: Info,
  },
};

export function GlobalSnackbar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const current = useSnackbarStore((s) => s.current);
  const dismiss = useSnackbarStore((s) => s.dismiss);

  if (!current) {
    return null;
  }

  const style = SEVERITY_STYLE[current.severity];
  const Icon = style.icon;

  return (
    <Snackbar
      key={current.id}
      open
      autoHideDuration={current.autoHideDuration}
      onClose={(_event, reason) => {
        if (reason === 'clickaway') return;
        dismiss(current.id);
      }}
      anchorOrigin={
        isMobile
          ? { vertical: 'bottom', horizontal: 'center' }
          : { vertical: 'top', horizontal: 'right' }
      }
      sx={{
        maxWidth: { xs: 'calc(100vw - 32px)', sm: 420 },
      }}
    >
      <Alert
        severity={current.severity}
        role={current.severity === 'error' ? 'alert' : 'status'}
        aria-live={current.severity === 'error' ? 'assertive' : 'polite'}
        icon={<Icon size={18} strokeWidth={2} />}
        action={
          <IconButton
            size="small"
            aria-label="Dismiss notification"
            onClick={() => dismiss(current.id)}
            sx={{ color: style.text }}
          >
            <X size={16} />
          </IconButton>
        }
        sx={{
          width: '100%',
          borderRadius: '12px',
          backgroundColor: style.bg,
          color: style.text,
          border: `1px solid ${style.border}`,
          boxShadow: 'var(--pp-shadow-popover)',
          alignItems: current.title ? 'flex-start' : 'center',
          '& .MuiAlert-icon': {
            color: style.text,
            mt: current.title ? 0.25 : 0,
          },
          '& .MuiAlert-message': {
            fontSize: '0.875rem',
            fontWeight: 500,
          },
        }}
      >
        {current.title && (
          <AlertTitle sx={{ fontWeight: 700, fontSize: '0.875rem', mb: 0.25, color: style.text }}>
            {current.title}
          </AlertTitle>
        )}
        {current.message}
      </Alert>
    </Snackbar>
  );
}
