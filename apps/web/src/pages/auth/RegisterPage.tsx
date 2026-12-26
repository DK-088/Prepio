import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Link as MuiLink,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { registerSchema } from '@prepio/validation';
import { Moon, Sun } from 'lucide-react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../app/store/authStore';
import { snackbar } from '../../app/store/snackbarStore';
import { useThemeStore } from '../../app/store/themeStore';
import { ApiClientError } from '../../services/apiClient';
import { authApi } from '../../services/authApi';

export function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const toggleMode = useThemeStore((s) => s.toggleMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const detectedTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      timezone: detectedTimezone,
    });
    if (!parsed.success) {
      const nextErrors: { name?: string; email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'name' && !nextErrors.name) nextErrors.name = issue.message;
        if (key === 'email' && !nextErrors.email) nextErrors.email = issue.message;
        if (key === 'password' && !nextErrors.password) nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      snackbar.validation(parsed.error);
      return;
    }

    setSubmitting(true);
    try {
      const session = await authApi.register(parsed.data);
      setSession(session);
      snackbar.success('Account and personal workspace created');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      snackbar.error(
        err instanceof ApiClientError ? err.message : 'Unable to create account right now',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
        backgroundColor: 'var(--pp-backdrop-auth)',
        position: 'relative',
      }}
    >
      <Tooltip title={resolvedMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
        <IconButton
          aria-label={resolvedMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={toggleMode}
          sx={{
            position: 'absolute',
            top: 20,
            right: 20,
            backgroundColor: 'var(--pp-bg-surface)',
            border: '1px solid var(--pp-border-default)',
          }}
        >
          {resolvedMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </IconButton>
      </Tooltip>

      <Card sx={{ width: '100%', maxWidth: 440, borderRadius: '20px', p: { xs: 1, sm: 2 } }}>
        <CardContent>
          <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={1} alignItems="center" textAlign="center">
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  px: resolvedMode === 'dark' ? 1.5 : 0,
                  py: resolvedMode === 'dark' ? 0.75 : 0,
                  backgroundColor: resolvedMode === 'dark' ? 'white' : 'transparent',
                }}
              >
                <Box
                  component="img"
                  src="/prepio-logo.jpg"
                  alt="Prepio — Learn, Practice, Excel"
                  sx={{
                    width: 190,
                    maxWidth: '100%',
                    height: 'auto',
                    display: 'block',
                    mixBlendMode: resolvedMode === 'light' ? 'multiply' : 'normal',
                  }}
                />
              </Box>
              <Typography variant="h1" sx={{ fontSize: '1.4rem' }}>
                Create your account
              </Typography>
              <Typography variant="body2" color="text.secondary">
                A private personal workspace will be created automatically
              </Typography>
            </Stack>

            <Stack spacing={2}>
              <TextField
                label="Full name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                error={Boolean(fieldErrors.name)}
                helperText={fieldErrors.name}
                autoComplete="name"
                required
                fullWidth
              />
              <TextField
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
                autoComplete="email"
                required
                fullWidth
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={Boolean(fieldErrors.password)}
                helperText={fieldErrors.password ?? 'Minimum 8 characters'}
                autoComplete="new-password"
                required
                fullWidth
              />
            </Stack>

            <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>
              {submitting ? 'Creating workspace…' : 'Create Account'}
            </Button>

            <Typography variant="body2" color="text.secondary" textAlign="center">
              Already have an account?{' '}
              <MuiLink component={RouterLink} to="/login" underline="hover" fontWeight={600}>
                Sign in
              </MuiLink>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
