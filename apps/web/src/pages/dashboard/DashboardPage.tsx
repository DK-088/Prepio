import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  Flame,
  RefreshCw,
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useThemeStore } from '../../app/store/themeStore';
import { useDashboardSummary } from '../../services/dashboardApi';
import { getPaletteTokens } from '../../styles/colors';

function KpiCard({
  label,
  value,
  icon: Icon,
  gold = false,
}: {
  label: string;
  value: string | number;
  icon: typeof BookOpen;
  gold?: boolean;
}) {
  return (
    <Card sx={{ borderRadius: '14px', height: '100%' }}>
      <CardContent sx={{ p: 2.25 }}>
        <Stack direction="row" spacing={1.75} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '9999px',
              backgroundColor: gold ? 'var(--pp-accent-gold-bg)' : 'var(--pp-bg-icon-tint)',
              color: gold ? 'var(--pp-accent-gold)' : 'var(--pp-icon-kpi)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={20} strokeWidth={1.9} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {label}
            </Typography>
            <Typography
              sx={{
                fontSize: '1.45rem',
                fontWeight: 700,
                lineHeight: 1.2,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {value}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const c = getPaletteTokens(colorPalette, resolvedMode);
  const { data, isLoading, isError, refetch } = useDashboardSummary();

  const hasStudyData = Boolean(data?.weeklyActivity.some((d) => d.studyMinutes > 0));
  const hasTaskOrProblemData = Boolean(
    data?.weeklyActivity.some((d) => d.completedTasks > 0 || d.acceptedSubmissions > 0),
  );

  if (isLoading) {
    return (
      <Stack spacing={2.5}>
        <Grid2 container spacing={2}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Grid2 key={i} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <Skeleton variant="rounded" height={88} sx={{ borderRadius: '14px' }} />
            </Grid2>
          ))}
        </Grid2>
        <Grid2 container spacing={2.5}>
          <Grid2 size={{ xs: 12, lg: 6 }}>
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: '16px' }} />
          </Grid2>
          <Grid2 size={{ xs: 12, lg: 6 }}>
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: '16px' }} />
          </Grid2>
        </Grid2>
      </Stack>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography fontWeight={600} sx={{ mb: 1.5, color: 'var(--pp-status-danger-text)' }}>
            Unable to load dashboard summary
          </Typography>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={() => void refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Stack spacing={2.5}>
      {/* Row 1: 5 KPI Stat Cards (matches reference UI) */}
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KpiCard label="Active Paths" value={data.activeLearningPaths} icon={BookOpen} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KpiCard label="Topics Completed" value={data.topicsCompleted} icon={CheckCircle2} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <KpiCard label="Problems Solved" value={data.problemsSolved} icon={Code2} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 6, lg: 2.4 }}>
          <KpiCard label="Study Time (7d)" value={`${data.studyMinutesThisWeek}m`} icon={Clock} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 2.4 }}>
          <KpiCard label="Current Streak" value={`${data.currentStreak}d`} icon={Flame} gold />
        </Grid2>
      </Grid2>

      {/* Row 2: 2 Analytics Chart Cards (50/50 split) */}
      <Grid2 container spacing={2.5}>
        <Grid2 size={{ xs: 12, lg: 6 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h2" fontWeight={700}>
                  Weekly Study Activity
                </Typography>
                <Chip
                  size="small"
                  label={`${data.studyMinutesToday}m today`}
                  sx={{
                    backgroundColor: 'var(--pp-status-success-bg)',
                    color: 'var(--pp-status-success-text)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                />
              </Stack>
              <Box sx={{ width: '100%', height: 240, display: 'grid', placeItems: 'center' }}>
                {hasStudyData ? (
                  <ResponsiveContainer>
                    <AreaChart data={data.weeklyActivity}>
                      <defs>
                        <linearGradient id="ppStudyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={c.chart1} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={c.chart1} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: c.textTertiary, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: c.textTertiary, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: c.surface,
                          borderColor: c.border,
                          borderRadius: 10,
                          color: c.textPrimary,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="studyMinutes"
                        name="Study Minutes"
                        stroke={c.chart1}
                        strokeWidth={2.5}
                        fill="url(#ppStudyGrad)"
                      />
                    </AreaChart>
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
                      No study sessions logged this week
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
                      Start the study timer on your calendar to see your daily minutes curve here.
                    </Typography>
                    <Button component={RouterLink} to="/calendar" size="small" variant="outlined" sx={{ mt: 0.5, borderRadius: '9999px' }}>
                      Start Study Timer
                    </Button>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, lg: 6 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <Typography variant="h2" fontWeight={700}>
                    Tasks &amp; Solved Problems
                  </Typography>
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box sx={{ width: 8, height: 8, borderRadius: '9999px', backgroundColor: 'var(--pp-chart-series-1)' }} />
                      <Typography variant="caption" color="text.secondary">Tasks</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box sx={{ width: 8, height: 8, borderRadius: '9999px', backgroundColor: 'var(--pp-chart-series-3)' }} />
                      <Typography variant="caption" color="text.secondary">Solved</Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Chip
                  size="small"
                  label={`${data.overdueTasks} overdue`}
                  sx={{
                    backgroundColor:
                      data.overdueTasks > 0 ? 'var(--pp-status-danger-bg)' : 'var(--pp-bg-subtle)',
                    color:
                      data.overdueTasks > 0 ? 'var(--pp-status-danger-text)' : 'var(--pp-text-secondary)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                />
              </Stack>
              <Box sx={{ width: '100%', height: 240, display: 'grid', placeItems: 'center' }}>
                {hasTaskOrProblemData ? (
                  <ResponsiveContainer>
                    <BarChart data={data.weeklyActivity}>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: c.textTertiary, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: c.textTertiary, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: c.surface,
                          borderColor: c.border,
                          borderRadius: 10,
                          color: c.textPrimary,
                        }}
                      />
                      <Bar dataKey="completedTasks" name="Completed Tasks" fill={c.chart1} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="acceptedSubmissions" name="Solved Problems" fill={c.chart3} radius={[6, 6, 0, 0]} />
                    </BarChart>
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
                      No completed tasks or solved problems yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
                      Complete a study task or get an accepted submission to populate this chart.
                    </Typography>
                    <Button component={RouterLink} to="/practice" size="small" variant="outlined" sx={{ mt: 0.5, borderRadius: '9999px' }}>
                      Browse Problems
                    </Button>
                  </Stack>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      {/* Row 3: Asymmetric 68/32 split (Table Card + Inverted Forest Spotlight Card) */}
      <Grid2 container spacing={2.5} alignItems="stretch">
        <Grid2 size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h2" fontWeight={700}>
                  Today&apos;s Planned Tasks
                </Typography>
                <Button component={RouterLink} to="/calendar" size="small" variant="outlined" sx={{ borderRadius: '9999px' }}>
                  Open Calendar
                </Button>
              </Stack>

              {data.todayTasks.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    No tasks scheduled for today yet.
                  </Typography>
                  <Button component={RouterLink} to="/calendar" variant="contained" size="small">
                    Schedule Study Task
                  </Button>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Task</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.todayTasks.map((task) => (
                        <TableRow key={task.id} hover sx={{ '&:last-child td': { borderBottom: 'none' } }}>
                          <TableCell sx={{ fontWeight: 600 }}>{task.title}</TableCell>
                          <TableCell sx={{ textTransform: 'capitalize' }}>
                            {task.taskType.replace('_', ' ')}
                          </TableCell>
                          <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>
                            {task.estimatedMinutes}m
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={task.status.replace('_', ' ')}
                              sx={{
                                textTransform: 'capitalize',
                                backgroundColor: 'var(--pp-status-warning-bg)',
                                color: 'var(--pp-status-warning-text)',
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              component={RouterLink}
                              to="/calendar"
                              size="small"
                              variant="outlined"
                              startIcon={<Eye size={13} />}
                              sx={{ borderRadius: '9999px', px: 1.25 }}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid2>

        {/* Dark Forest Spotlight Card */}
        <Grid2 size={{ xs: 12, lg: 4 }}>
          <Card
            sx={{
              height: '100%',
              backgroundColor: 'var(--pp-sidebar-bg)',
              color: 'var(--pp-sidebar-text)',
              boxShadow: 'var(--pp-shadow-spotlight)',
              border: resolvedMode === 'dark' ? '1px solid var(--pp-border-default)' : 'none',
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography fontWeight={700} fontSize="1rem" sx={{ mb: 1.5 }}>
                Focus & Revisions
              </Typography>

              <Box
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  backgroundColor: 'var(--pp-sidebar-active-bg)',
                  mb: 2,
                }}
              >
                {data.continueLearning ? (
                  <Stack spacing={1}>
                    <Typography variant="caption" sx={{ color: 'var(--pp-sidebar-active-text)', fontWeight: 600 }}>
                      CONTINUE LEARNING · {data.continueLearning.completionPercentage}%
                    </Typography>
                    <Typography fontWeight={700} fontSize="0.98rem">
                      {data.continueLearning.topicTitle}
                    </Typography>
                    <Button
                      component={RouterLink}
                      to={`/learn/${data.continueLearning.pathSlug}/${data.continueLearning.topicSlug}`}
                      size="small"
                      variant="contained"
                      endIcon={<ArrowRight size={14} />}
                      sx={{ alignSelf: 'flex-start', borderRadius: '9999px' }}
                    >
                      Resume
                    </Button>
                  </Stack>
                ) : (
                  <Stack spacing={1}>
                    <Typography variant="caption" sx={{ color: 'var(--pp-sidebar-active-text)', fontWeight: 600 }}>
                      GET STARTED
                    </Typography>
                    <Typography fontWeight={700} fontSize="0.95rem">
                      Start the DSA Roadmap
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/roadmaps/dsa"
                      size="small"
                      variant="contained"
                      endIcon={<ArrowRight size={14} />}
                      sx={{ alignSelf: 'flex-start', borderRadius: '9999px' }}
                    >
                      Explore DSA
                    </Button>
                  </Stack>
                )}
              </Box>

              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'var(--pp-sidebar-text-muted)', fontWeight: 600 }}>
                    REVISIONS DUE ({data.revisionTasksDue})
                  </Typography>
                  <Button
                    component={RouterLink}
                    to="/revision"
                    size="small"
                    sx={{ color: 'var(--pp-sidebar-active-text)', fontSize: '0.75rem', p: 0 }}
                  >
                    View all
                  </Button>
                </Stack>

                {data.upcomingRevisions.length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'var(--pp-sidebar-text-muted)' }}>
                    No revisions due right now.
                  </Typography>
                ) : (
                  data.upcomingRevisions.map((rev) => (
                    <Stack
                      key={rev.id}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{
                        py: 1,
                        borderTop: '1px solid var(--pp-sidebar-border)',
                      }}
                    >
                      <Typography fontSize="0.86rem" fontWeight={500} noWrap>
                        {rev.topicTitle ?? rev.problemTitle ?? 'Revision Task'}
                      </Typography>
                      <Chip
                        size="small"
                        label={`${rev.intervalDays}d`}
                        sx={{
                          backgroundColor: 'var(--pp-sidebar-active-bg)',
                          color: 'var(--pp-sidebar-active-text)',
                        }}
                      />
                    </Stack>
                  ))
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>
    </Stack>
  );
}
