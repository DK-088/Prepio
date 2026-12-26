import { useEffect, useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { ColorPaletteId, ThemePreference } from '@preppilot/shared-types';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useAuthStore } from '../../app/store/authStore';
import { snackbar } from '../../app/store/snackbarStore';
import { useThemeStore } from '../../app/store/themeStore';
import { ApiClientError } from '../../services/apiClient';
import { usersApi } from '../../services/authApi';
import {
  getPaletteTokens,
  PALETTE_DEFINITIONS,
  type PaletteDefinition,
} from '../../styles/colors';

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Singapore',
  'Australia/Sydney',
];

const THEME_MODES: { value: ThemePreference; label: string; desc: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', desc: 'Clean bright workspace surfaces', icon: Sun },
  { value: 'dark', label: 'Dark', desc: 'Low-glare tinted dark surfaces', icon: Moon },
  { value: 'system', label: 'System', desc: 'Matches your OS appearance', icon: Monitor },
];

const PALETTE_GROUPS: Array<{ key: PaletteDefinition['group']; title: string }> = [
  { key: 'default', title: 'Default' },
  { key: 'recommended', title: 'Recommended SaaS Palettes' },
  { key: 'more', title: 'More Palettes' },
];

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const setProfile = useAuthStore((s) => s.setProfile);
  const preference = useThemeStore((s) => s.preference);
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const setPreference = useThemeStore((s) => s.setPreference);
  const setColorPalette = useThemeStore((s) => s.setColorPalette);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? user?.name ?? '');
  const [timezone, setTimezone] = useState(profile?.timezone ?? 'Asia/Kolkata');
  const [dailyGoal, setDailyGoal] = useState(
    String(profile?.preferences.dailyStudyGoalMinutes ?? 90),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName ?? user?.name ?? '');
      setTimezone(profile.timezone);
      setDailyGoal(String(profile.preferences.dailyStudyGoalMinutes));
    }
  }, [profile, user?.name]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();

    const goalNum = Number(dailyGoal);
    if (!Number.isInteger(goalNum) || goalNum < 10 || goalNum > 720) {
      snackbar.validation(
        'Daily study goal must be a whole number between 10 and 720 minutes.',
      );
      return;
    }

    setSaving(true);
    try {
      const [updatedProfile, updatedPrefs] = await Promise.all([
        usersApi.updateProfile({ displayName, timezone }),
        usersApi.updateSettings({
          dailyStudyGoalMinutes: goalNum,
          theme: preference,
          colorPalette,
        }),
      ]);

      setProfile({ ...updatedProfile, preferences: updatedPrefs });
      snackbar.success('Settings saved');
    } catch (err) {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTheme = async (mode: ThemePreference) => {
    setPreference(mode);
    try {
      const updatedPrefs = await usersApi.updateSettings({ theme: mode });
      if (profile) {
        setProfile({ ...profile, preferences: updatedPrefs });
      }
      snackbar.success(`Theme updated to ${mode}`);
    } catch {
      snackbar.warning('Theme applied locally, but could not sync to your account');
    }
  };

  const handleSelectPalette = async (paletteId: ColorPaletteId, name: string) => {
    setColorPalette(paletteId);
    try {
      const updatedPrefs = await usersApi.updateSettings({ colorPalette: paletteId });
      if (profile) {
        setProfile({ ...profile, preferences: updatedPrefs });
      }
      snackbar.success(`Color palette changed to ${name}`);
    } catch {
      snackbar.warning('Palette applied locally, but could not sync to your account');
    }
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 960 }}>
      {/* Appearance: Mode + Color Palettes */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h2" gutterBottom>
                Appearance
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Choose Light, Dark, or System mode — every palette below includes a tuned dark mode.
              </Typography>

              <Grid2 container spacing={2}>
                {THEME_MODES.map(({ value, label, desc, icon: Icon }) => {
                  const active = preference === value;
                  return (
                    <Grid2 key={value} size={{ xs: 12, sm: 4 }}>
                      <Box
                        component="button"
                        type="button"
                        onClick={() => void handleSelectTheme(value)}
                        aria-pressed={active}
                        sx={{
                          width: '100%',
                          textAlign: 'left',
                          p: 2,
                          borderRadius: '14px',
                          border: `2px solid ${active ? 'var(--pp-accent-emerald)' : 'var(--pp-border-default)'}`,
                          backgroundColor: active ? 'var(--pp-bg-subtle)' : 'var(--pp-bg-surface)',
                          color: 'var(--pp-text-primary)',
                          cursor: 'pointer',
                          font: 'inherit',
                          transition: 'border-color 150ms ease, background-color 150ms ease',
                          '&:hover': { borderColor: 'var(--pp-accent-emerald)' },
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                          <Icon size={18} />
                          <Typography fontWeight={600} fontSize="0.95rem">
                            {label}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {desc}
                        </Typography>
                      </Box>
                    </Grid2>
                  );
                })}
              </Grid2>
            </Box>

            {/* Grouped Color Palette Picker */}
            <Stack spacing={2.5}>
              {PALETTE_GROUPS.map(({ key, title }) => {
                const items = PALETTE_DEFINITIONS.filter((p) => p.group === key);
                return (
                  <Box key={key}>
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: 'var(--pp-text-secondary)',
                        mb: 1.25,
                      }}
                    >
                      {title}
                    </Typography>
                    <Grid2 container spacing={1.75}>
                      {items.map((def) => {
                        const active = colorPalette === def.id;
                        const preview = getPaletteTokens(def.id, resolvedMode);
                        return (
                          <Grid2 key={def.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Box
                              component="button"
                              type="button"
                              onClick={() => void handleSelectPalette(def.id, def.name)}
                              aria-pressed={active}
                              sx={{
                                width: '100%',
                                textAlign: 'left',
                                p: 1.75,
                                borderRadius: '14px',
                                border: `2px solid ${active ? preview.emerald : 'var(--pp-border-default)'}`,
                                backgroundColor: active
                                  ? 'var(--pp-bg-subtle)'
                                  : 'var(--pp-bg-surface)',
                                color: 'var(--pp-text-primary)',
                                cursor: 'pointer',
                                font: 'inherit',
                                transition: 'border-color 150ms ease, transform 120ms ease',
                                '&:hover': {
                                  borderColor: preview.emerald,
                                },
                              }}
                            >
                              {/* Mini Live UI Swatch Bar */}
                              <Box
                                sx={{
                                  display: 'flex',
                                  height: 36,
                                  borderRadius: '8px',
                                  overflow: 'hidden',
                                  border: `1px solid ${preview.border}`,
                                  mb: 1.25,
                                }}
                              >
                                <Box sx={{ width: '26%', backgroundColor: preview.sidebarBg, position: 'relative' }}>
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      left: 0,
                                      top: 10,
                                      bottom: 10,
                                      width: 3,
                                      backgroundColor: preview.sidebarActiveBar,
                                    }}
                                  />
                                </Box>
                                <Box
                                  sx={{
                                    flex: 1,
                                    backgroundColor: preview.canvas,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    gap: 0.75,
                                    px: 1.25,
                                  }}
                                >
                                  <Box
                                    sx={{
                                      width: 14,
                                      height: 14,
                                      borderRadius: '9999px',
                                      backgroundColor: preview.emerald,
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      width: 14,
                                      height: 14,
                                      borderRadius: '9999px',
                                      backgroundColor: preview.sidebarActiveBar,
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      width: 14,
                                      height: 14,
                                      borderRadius: '9999px',
                                      backgroundColor: preview.surface,
                                      border: `1px solid ${preview.borderStrong}`,
                                    }}
                                  />
                                </Box>
                              </Box>

                              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                                <Box sx={{ minWidth: 0 }}>
                                  <Stack direction="row" spacing={0.75} alignItems="center">
                                    <Typography fontWeight={700} fontSize="0.88rem" noWrap>
                                      {def.name}
                                    </Typography>
                                    {def.recommended && (
                                      <Chip
                                        size="small"
                                        label="Pick"
                                        sx={{
                                          height: 18,
                                          fontSize: '0.65rem',
                                          backgroundColor: 'var(--pp-bg-icon-tint)',
                                          color: 'var(--pp-icon-kpi)',
                                        }}
                                      />
                                    )}
                                  </Stack>
                                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                                    {def.description}
                                  </Typography>
                                </Box>

                                {active && (
                                  <Box
                                    sx={{
                                      width: 22,
                                      height: 22,
                                      borderRadius: '9999px',
                                      backgroundColor: preview.emerald,
                                      color: preview.emeraldText,
                                      display: 'grid',
                                      placeItems: 'center',
                                      flexShrink: 0,
                                    }}
                                  >
                                    <Check size={14} strokeWidth={2.5} />
                                  </Box>
                                )}
                              </Stack>
                            </Box>
                          </Grid2>
                        );
                      })}
                    </Grid2>
                  </Box>
                );
              })}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Profile & Study Preferences */}
      <Card component="form" onSubmit={handleSaveProfile} noValidate>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h2" gutterBottom>
                Profile &amp; Study Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your timezone controls calendar dates and daily streak calculations.
              </Typography>
            </Box>

            <Grid2 container spacing={2}>
              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  fullWidth
                />
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField label="Email" value={user?.email ?? ''} disabled fullWidth />
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  label="Timezone"
                  value={TIMEZONES.includes(timezone) ? timezone : 'Asia/Kolkata'}
                  onChange={(e) => setTimezone(e.target.value)}
                  fullWidth
                >
                  {TIMEZONES.map((tz) => (
                    <MenuItem key={tz} value={tz}>
                      {tz}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Daily Study Goal (minutes)"
                  type="number"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  slotProps={{ htmlInput: { min: 10, max: 720, step: 5 } }}
                  fullWidth
                />
              </Grid2>
            </Grid2>

            <Stack direction="row" justifyContent="flex-end">
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
