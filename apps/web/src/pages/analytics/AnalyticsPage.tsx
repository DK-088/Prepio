import {
  Box,
  Button,
  Card,
  CardContent,
  Grid2,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, Code2 } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useThemeStore } from '../../app/store/themeStore';
import { useAnalyticsActivity, useAnalyticsOverview } from '../../services/dashboardApi';
import { getPaletteTokens } from '../../styles/colors';

export function AnalyticsPage() {
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const c = getPaletteTokens(colorPalette, resolvedMode);

  const overviewQuery = useAnalyticsOverview();
  const activityQuery = useAnalyticsActivity(14);

  if (overviewQuery.isLoading || activityQuery.isLoading) {
    return <Skeleton variant="rounded" height={420} sx={{ borderRadius: '16px' }} />;
  }

  const overview = overviewQuery.data;
  const activity = activityQuery.data ?? [];

  if (!overview) return null;

  const hasStudyMinutes = activity.some((d) => d.studyMinutes > 0);
  const hasSolvedProblems = overview.problemsSolved > 0;

  const difficultyData = [
    { name: 'Easy', value: overview.difficultyBreakdown.easy, color: c.chart1 },
    { name: 'Medium', value: overview.difficultyBreakdown.medium, color: c.chart3 },
    { name: 'Hard', value: overview.difficultyBreakdown.hard, color: c.chart4 },
  ];

  return (
    <Stack spacing={2.5}>
      <Grid2 container spacing={2.5}>
        <Grid2 size={{ xs: 12, lg: 7 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h2" fontWeight={700} sx={{ mb: 2 }}>
                Study Minutes (Last 14 Days)
              </Typography>
              <Box sx={{ width: '100%', height: 280, display: 'grid', placeItems: 'center' }}>
                {hasStudyMinutes ? (
                  <ResponsiveContainer>
                    <BarChart data={activity}>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: c.textTertiary, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: c.textTertiary, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: c.surface,
                          borderColor: c.border,
                          borderRadius: 10,
                          color: c.textPrimary,
                        }}
                      />
                      <Bar
                        dataKey="studyMinutes"
                        name="Minutes"
                        fill={c.chart1}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Stack spacing={1.25} alignItems="center" textAlign="center" sx={{ px: 2 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '9999px',
                        backgroundColor: 'var(--pp-bg-icon-tint)',
                        color: 'var(--pp-icon-kpi)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Clock size={22} />
                    </Box>
                    <Typography fontWeight={600} fontSize="0.95rem">
                      No study sessions recorded yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
                      Use the study timer on your calendar to track daily minutes over the last 14
                      days.
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/calendar"
                      size="small"
                      variant="outlined"
                      sx={{ mt: 0.5, borderRadius: '9999px' }}
                    >
                      Open Calendar
                    </Button>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h2" fontWeight={700} sx={{ mb: 2 }}>
                Solved Problems by Difficulty
              </Typography>
              <Box sx={{ width: '100%', height: 240, display: 'grid', placeItems: 'center' }}>
                {hasSolvedProblems ? (
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={difficultyData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={85}
                      >
                        {difficultyData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: c.surface,
                          borderColor: c.border,
                          borderRadius: 10,
                          color: c.textPrimary,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Stack spacing={1.25} alignItems="center" textAlign="center" sx={{ px: 2 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '9999px',
                        backgroundColor: 'var(--pp-accent-gold-bg)',
                        color: 'var(--pp-accent-gold)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Code2 size={22} />
                    </Box>
                    <Typography fontWeight={600} fontSize="0.95rem">
                      No solved problems yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 260 }}>
                      Submit an accepted solution to visualize your Easy, Medium, and Hard mix.
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/practice"
                      size="small"
                      variant="outlined"
                      sx={{ mt: 0.5, borderRadius: '9999px' }}
                    >
                      Browse Problems
                    </Button>
                  </Stack>
                )}
              </Box>
              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                {difficultyData.map((d) => (
                  <Stack key={d.name} direction="row" spacing={0.6} alignItems="center">
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '9999px',
                        backgroundColor: d.color,
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      <strong>{d.name}:</strong> {d.value}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h2" fontWeight={700} sx={{ mb: 2 }}>
            Learning Path Completion
          </Typography>
          <Stack spacing={2}>
            {overview.paths.map((p) => (
              <Box key={p.learningPathId}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography fontWeight={600} fontSize="0.9rem">
                    {p.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {p.completedTopics}/{p.totalTopics} topics ({p.completionPercentage}%)
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={p.completionPercentage}
                  sx={{
                    height: 8,
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-progress-track)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: '9999px',
                      backgroundColor: 'var(--pp-accent-emerald)',
                    },
                  }}
                />
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
