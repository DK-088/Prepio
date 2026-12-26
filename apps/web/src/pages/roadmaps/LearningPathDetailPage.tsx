import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Link as MuiLink,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import type { DifficultyLevel, TopicProgressStatus } from '@preppilot/shared-types';
import { ArrowRight, CheckCircle2, ChevronDown, Clock, RefreshCw } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useLearningPath, usePathModules } from '../../services/learningApi';
import { useEnrollPath, usePathProgress } from '../../services/progressApi';

const PROGRESS_BADGE: Record<TopicProgressStatus, { bg: string; text: string; label: string }> = {
  not_started: {
    bg: 'var(--pp-bg-subtle)',
    text: 'var(--pp-text-secondary)',
    label: 'Not started',
  },
  in_progress: {
    bg: 'var(--pp-status-warning-bg)',
    text: 'var(--pp-status-warning-text)',
    label: 'In progress',
  },
  completed: {
    bg: 'var(--pp-status-success-bg)',
    text: 'var(--pp-status-success-text)',
    label: 'Completed',
  },
};

const DIFFICULTY_STYLE: Record<DifficultyLevel, { bg: string; text: string; label: string }> = {
  beginner: {
    bg: 'var(--pp-status-success-bg)',
    text: 'var(--pp-status-success-text)',
    label: 'Beginner',
  },
  intermediate: {
    bg: 'var(--pp-status-warning-bg)',
    text: 'var(--pp-status-warning-text)',
    label: 'Intermediate',
  },
  advanced: {
    bg: 'var(--pp-status-danger-bg)',
    text: 'var(--pp-status-danger-text)',
    label: 'Advanced',
  },
};

export function LearningPathDetailPage() {
  const { pathSlug } = useParams();
  const pathQuery = useLearningPath(pathSlug);
  const modulesQuery = usePathModules(pathSlug);
  const progressQuery = usePathProgress(pathSlug);
  const enrollMutation = useEnrollPath(pathSlug);

  if (pathQuery.isLoading || modulesQuery.isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={110} sx={{ borderRadius: '16px' }} />
        <Skeleton variant="rounded" height={80} sx={{ borderRadius: '16px' }} />
        <Skeleton variant="rounded" height={80} sx={{ borderRadius: '16px' }} />
      </Stack>
    );
  }

  if (pathQuery.isError || modulesQuery.isError || !pathQuery.data) {
    return (
      <Card>
        <CardContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography fontWeight={600} sx={{ mb: 1, color: 'var(--pp-status-danger-text)' }}>
            Unable to load this learning path
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={() => {
              void pathQuery.refetch();
              void modulesQuery.refetch();
            }}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const path = pathQuery.data;
  const modules = modulesQuery.data ?? [];
  const summary = progressQuery.data;

  return (
    <Stack spacing={3}>
      <Breadcrumbs aria-label="Breadcrumb">
        <MuiLink component={RouterLink} to="/roadmaps" underline="hover" color="text.secondary">
          Learning Roadmaps
        </MuiLink>
        <Typography color="text.primary" fontWeight={600}>
          {path.title}
        </Typography>
      </Breadcrumbs>

      {/* Path Summary Card */}
      <Card
        sx={{
          backgroundColor: 'var(--pp-sidebar-bg)',
          color: 'var(--pp-sidebar-text)',
          boxShadow: 'var(--pp-shadow-spotlight)',
          border: '1px solid var(--pp-border-default)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
          >
            <Box sx={{ flex: 1 }}>
              <Typography variant="h1" sx={{ fontSize: '1.4rem', mb: 0.75 }}>
                {path.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'var(--pp-sidebar-text-muted)', mb: 1.5 }}>
                {path.description}
              </Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Chip
                  size="small"
                  label={`${path.moduleCount ?? 0} Modules`}
                  sx={{
                    backgroundColor: 'var(--pp-sidebar-active-bg)',
                    color: 'var(--pp-sidebar-active-text)',
                  }}
                />
                <Chip
                  size="small"
                  label={`${path.topicCount ?? 0} Topics`}
                  sx={{
                    backgroundColor: 'var(--pp-sidebar-active-bg)',
                    color: 'var(--pp-sidebar-text)',
                  }}
                />
                {summary && (
                  <Chip
                    size="small"
                    icon={summary.enrolled ? <CheckCircle2 size={13} /> : undefined}
                    label={`${summary.overallCompletionPercentage}% complete`}
                    sx={{
                      backgroundColor: 'var(--pp-sidebar-active-bg)',
                      color: 'var(--pp-sidebar-text)',
                      '& .MuiChip-icon': { color: 'var(--pp-sidebar-active-text)' },
                    }}
                  />
                )}
              </Stack>
            </Box>

            {summary && !summary.enrolled && (
              <Button
                variant="contained"
                disabled={enrollMutation.isPending}
                onClick={() => enrollMutation.mutate(path.id)}
                sx={{ borderRadius: '9999px', px: 2.5, flexShrink: 0 }}
              >
                {enrollMutation.isPending ? 'Enrolling…' : 'Enroll in Path'}
              </Button>
            )}
          </Stack>

          {summary && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress
                variant="determinate"
                value={summary.overallCompletionPercentage}
                aria-label={`Overall path progress ${summary.overallCompletionPercentage}%`}
                sx={{
                  height: 6,
                  borderRadius: '9999px',
                  backgroundColor: 'var(--pp-sidebar-active-bg)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-sidebar-active-text)',
                  },
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Ordered Modules */}
      <Stack spacing={1.5}>
        {modules.map((mod, idx) => (
          <Accordion
            key={mod.id}
            defaultExpanded={idx < 2}
            disableGutters
            sx={{
              borderRadius: '16px !important',
              border: '1px solid var(--pp-border-default)',
              backgroundColor: 'var(--pp-bg-surface)',
              boxShadow: 'var(--pp-shadow-card)',
              overflow: 'hidden',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary expandIcon={<ChevronDown size={18} />} sx={{ px: 2.5, py: 1 }}>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, pr: 2 }}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: '8px',
                    backgroundColor: 'var(--pp-bg-icon-tint)',
                    color: 'var(--pp-icon-kpi)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {mod.sequence}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography fontWeight={700} fontSize="0.96rem">
                    {mod.title}
                  </Typography>
                  {mod.description && (
                    <Typography variant="caption" color="text.secondary">
                      {mod.description}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </AccordionSummary>

            <AccordionDetails sx={{ p: 0, borderTop: '1px solid var(--pp-border-default)' }}>
              {mod.topics.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ p: 2.5 }}>
                  Topics for this module are coming soon.
                </Typography>
              ) : (
                mod.topics.map((topic, tIdx) => {
                  const diff = DIFFICULTY_STYLE[topic.difficulty];
                  const topicProg = summary?.topicProgress[topic.id];
                  const progBadge = PROGRESS_BADGE[topicProg?.status ?? 'not_started'];
                  return (
                    <Stack
                      key={topic.id}
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1.5}
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      justifyContent="space-between"
                      sx={{
                        px: 2.5,
                        py: 1.75,
                        borderTop: tIdx === 0 ? 'none' : '1px solid var(--pp-border-default)',
                        '&:hover': { backgroundColor: 'var(--pp-bg-subtle)' },
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={600} fontSize="0.9rem">
                          {topic.title}
                        </Typography>
                        {topic.summary && (
                          <Typography variant="caption" color="text.secondary">
                            {topic.summary}
                          </Typography>
                        )}
                      </Box>

                      <Stack direction="row" spacing={1} alignItems="center" flexShrink={0} flexWrap="wrap">
                        {topicProg && (
                          <Chip
                            size="small"
                            label={`${progBadge.label} · ${topicProg.completionPercentage}%`}
                            sx={{
                              backgroundColor: progBadge.bg,
                              color: progBadge.text,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          />
                        )}
                        <Chip
                          size="small"
                          label={diff.label}
                          sx={{ backgroundColor: diff.bg, color: diff.text }}
                        />
                        {topic.estimatedMinutes && (
                          <Chip
                            size="small"
                            icon={<Clock size={12} />}
                            label={`${topic.estimatedMinutes}m`}
                            sx={{
                              backgroundColor: 'var(--pp-bg-subtle)',
                              color: 'var(--pp-text-secondary)',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          />
                        )}
                        <Button
                          component={RouterLink}
                          to={`/learn/${path.slug}/${topic.slug}`}
                          size="small"
                          variant="outlined"
                          endIcon={<ArrowRight size={14} />}
                          sx={{ borderRadius: '9999px', px: 1.5 }}
                        >
                          Open
                        </Button>
                      </Stack>
                    </Stack>
                  );
                })
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Stack>
  );
}
