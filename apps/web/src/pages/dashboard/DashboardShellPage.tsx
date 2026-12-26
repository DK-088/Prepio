import {
  Box,
  Button,
  Card,
  CardContent,
  Grid2,
  Stack,
  Typography,
} from '@mui/material';
import { Clock, Compass, ShieldCheck } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuthStore } from '../../app/store/authStore';

export function DashboardShellPage() {
  const user = useAuthStore((s) => s.user);
  const workspace = useAuthStore((s) => s.workspace);
  const profile = useAuthStore((s) => s.profile);

  return (
    <Stack spacing={3}>
      {/* Spotlight Focus Card (matches UI Consistency Design System) */}
      <Card
        sx={{
          backgroundColor: 'var(--pp-sidebar-bg)',
          color: 'var(--pp-sidebar-text)',
          boxShadow: 'var(--pp-shadow-spotlight)',
          border: '1px solid var(--pp-border-default)',
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--pp-sidebar-active-text)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  mb: 0.5,
                }}
              >
                Personal Workspace Active
              </Typography>
              <Typography variant="h2" sx={{ fontSize: '1.3rem', fontWeight: 700, mb: 0.5 }}>
                Welcome, {user?.name ?? 'Learner'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'var(--pp-sidebar-text-muted)' }}>
                {workspace?.name} · Timezone: {profile?.timezone ?? 'Asia/Kolkata'}
              </Typography>
            </Box>

            <Button
              component={RouterLink}
              to="/roadmaps/dsa"
              variant="contained"
              startIcon={<Compass size={16} />}
              sx={{ borderRadius: '9999px', px: 2.5 }}
            >
              Open DSA Roadmap
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Honest Phase 02 status cards (no fabricated analytics metrics) */}
      <Grid2 container spacing={2.5}>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-bg-icon-tint)',
                    color: 'var(--pp-icon-kpi)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={20} />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Authentication
                  </Typography>
                  <Typography fontWeight={700} fontSize="1.05rem">
                    Session Protected
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-bg-icon-tint)',
                    color: 'var(--pp-icon-kpi)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Clock size={20} />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Daily Study Goal
                  </Typography>
                  <Typography
                    fontWeight={700}
                    fontSize="1.05rem"
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {profile?.preferences.dailyStudyGoalMinutes ?? 90} min / day
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-accent-gold-bg)',
                    color: 'var(--pp-accent-gold)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Compass size={20} />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Next Milestone
                  </Typography>
                  <Typography fontWeight={700} fontSize="1.05rem">
                    Phase 03: DSA Roadmap
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h2" gutterBottom>
            Dashboard Metrics Coming in Phase 09
          </Typography>
          <Typography variant="body2" color="text.secondary">
            To keep Prepio accurate, no placeholder statistics are shown. Real learning
            progress, study time, coding submissions, calendar tasks, and revision widgets will
            appear here as Phases 03–09 are completed.
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
}
