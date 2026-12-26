import { useState } from 'react';
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  Link as MuiLink,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { ArrowLeft, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { LessonRenderer } from '../../components/learning/LessonRenderer';
import { TopicProgressCard } from '../../components/learning/TopicProgressCard';
import { useTopicPage } from '../../services/learningApi';
import { usePathProgress } from '../../services/progressApi';

export function TopicLearningPage() {
  const { pathSlug, topicSlug } = useParams();
  const { data, isLoading, isError, refetch } = useTopicPage(pathSlug, topicSlug);
  const progressQuery = usePathProgress(pathSlug);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton width={260} height={24} />
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: '16px' }} />
      </Stack>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography fontWeight={600} sx={{ mb: 1, color: 'var(--pp-status-danger-text)' }}>
            Unable to load this topic
          </Typography>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={() => void refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { path, module: mod, topic, lessons } = data;
  const activeLesson = lessons[activeLessonIdx] ?? lessons[0];

  return (
    <Stack spacing={2.5}>
      <Breadcrumbs aria-label="Breadcrumb">
        <MuiLink component={RouterLink} to="/roadmaps" underline="hover" color="text.secondary">
          Roadmaps
        </MuiLink>
        <MuiLink
          component={RouterLink}
          to={`/roadmaps/${path.slug}`}
          underline="hover"
          color="text.secondary"
        >
          {path.title}
        </MuiLink>
        <Typography color="text.primary" fontWeight={600}>
          {topic.title}
        </Typography>
      </Breadcrumbs>

      <Grid2 container spacing={2.5} alignItems="flex-start">
        {/* Main Lesson Reading Column */}
        <Grid2 size={{ xs: 12, lg: 8.5 }}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Module {mod.sequence}: {mod.title}
                  </Typography>
                  <Typography variant="h1" sx={{ mt: 0.5, mb: 1 }}>
                    {topic.title}
                  </Typography>
                  {topic.summary && (
                    <Typography variant="body2" color="text.secondary">
                      {topic.summary}
                    </Typography>
                  )}
                </Box>

                {lessons.length > 1 && (
                  <Tabs
                    value={activeLessonIdx}
                    onChange={(_e, val: number) => setActiveLessonIdx(val)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ borderBottom: '1px solid var(--pp-border-default)' }}
                  >
                    {lessons.map((lesson) => (
                      <Tab key={lesson.id} label={lesson.title} />
                    ))}
                  </Tabs>
                )}

                {activeLesson ? (
                  <Box>
                    <Typography
                      variant="h2"
                      sx={{ fontSize: '1.15rem', fontWeight: 700, mb: 2 }}
                    >
                      {activeLesson.title}
                    </Typography>
                    <LessonRenderer blocks={activeLesson.contentBlocks} />
                  </Box>
                ) : (
                  <Box
                    sx={{
                      p: 3,
                      borderRadius: '14px',
                      backgroundColor: 'var(--pp-bg-subtle)',
                      textAlign: 'center',
                    }}
                  >
                    <Typography fontWeight={600} gutterBottom>
                      Lesson content coming soon
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      This topic is part of the roadmap outline. Detailed lessons will be added
                      in upcoming content updates.
                    </Typography>
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid2>

        {/* Right Context Rail */}
        <Grid2 size={{ xs: 12, lg: 3.5 }}>
          <Stack spacing={2} sx={{ position: { lg: 'sticky' }, top: { lg: 20 } }}>
            <TopicProgressCard
              pathSlug={path.slug}
              topicId={topic.id}
              progress={progressQuery.data?.topicProgress[topic.id]}
            />
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip
                      size="small"
                      label={topic.difficulty}
                      sx={{
                        textTransform: 'capitalize',
                        backgroundColor: 'var(--pp-bg-icon-tint)',
                        color: 'var(--pp-icon-kpi)',
                      }}
                    />
                    {topic.estimatedMinutes && (
                      <Chip
                        size="small"
                        icon={<Clock size={12} />}
                        label={`~${topic.estimatedMinutes} min`}
                        sx={{
                          backgroundColor: 'var(--pp-bg-subtle)',
                          color: 'var(--pp-text-secondary)',
                        }}
                      />
                    )}
                  </Stack>

                  {topic.learningObjectives.length > 0 && (
                    <Box>
                      <Typography fontWeight={700} fontSize="0.88rem" sx={{ mb: 1 }}>
                        Learning Objectives
                      </Typography>
                      <Stack spacing={1}>
                        {topic.learningObjectives.map((obj, idx) => (
                          <Stack key={idx} direction="row" spacing={1} alignItems="flex-start">
                            <Box sx={{ color: 'var(--pp-accent-emerald)', mt: 0.25, flexShrink: 0 }}>
                              <CheckCircle2 size={15} />
                            </Box>
                            <Typography variant="body2" color="text.secondary" lineHeight={1.5}>
                              {obj}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>
                  )}

                  <Button
                    component={RouterLink}
                    to={`/notes?topicId=${topic.id}`}
                    variant="contained"
                    fullWidth
                  >
                    Topic Notes
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/calendar?topicId=${topic.id}`}
                    variant="outlined"
                    fullWidth
                  >
                    Schedule Study
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/roadmaps/${path.slug}`}
                    variant="outlined"
                    startIcon={<ArrowLeft size={16} />}
                    fullWidth
                  >
                    Back to Roadmap
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid2>
      </Grid2>
    </Stack>
  );
}
