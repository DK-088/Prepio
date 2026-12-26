import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { ArrowRight, BookOpen, Clock, Code2, RefreshCw } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useLearningPaths } from '../../services/learningApi';

export function RoadmapsPage() {
  const { data: paths, isLoading, isError, refetch } = useLearningPaths();

  if (isLoading) {
    return (
      <Grid2 container spacing={2.5}>
        {[1, 2, 3].map((i) => (
          <Grid2 key={i} size={{ xs: 12, md: 6, xl: 4 }}>
            <Skeleton variant="rounded" height={220} sx={{ borderRadius: '16px' }} />
          </Grid2>
        ))}
      </Grid2>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography fontWeight={600} sx={{ mb: 1, color: 'var(--pp-status-danger-text)' }}>
            Unable to load learning roadmaps
          </Typography>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={() => void refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!paths || paths.length === 0) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h2" gutterBottom>
            No published learning paths yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Run <code>npm run seed</code> to populate the initial DSA roadmap.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="body2" color="text.secondary">
          Self-paced structured tracks. Choose a path to explore modules, topics, and lessons.
        </Typography>
      </Box>

      <Grid2 container spacing={2.5}>
        {paths.map((path) => (
          <Grid2 key={path.id} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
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
                    <Code2 size={20} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h2" fontWeight={700} noWrap>
                      {path.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {path.category} · {path.defaultLanguage ?? 'General'}
                    </Typography>
                  </Box>
                </Stack>

                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {path.description}
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    size="small"
                    icon={<BookOpen size={13} />}
                    label={`${path.moduleCount ?? 0} modules · ${path.topicCount ?? 0} topics`}
                    sx={{
                      backgroundColor: 'var(--pp-bg-subtle)',
                      color: 'var(--pp-text-primary)',
                    }}
                  />
                  {path.estimatedHours && (
                    <Chip
                      size="small"
                      icon={<Clock size={13} />}
                      label={`~${path.estimatedHours} hrs`}
                      sx={{
                        backgroundColor: 'var(--pp-status-info-bg)',
                        color: 'var(--pp-status-info-text)',
                      }}
                    />
                  )}
                </Stack>

                <Button
                  component={RouterLink}
                  to={`/roadmaps/${path.slug}`}
                  variant="contained"
                  endIcon={<ArrowRight size={16} />}
                  fullWidth
                >
                  Open Roadmap
                </Button>
              </CardContent>
            </Card>
          </Grid2>
        ))}
      </Grid2>
    </Stack>
  );
}
