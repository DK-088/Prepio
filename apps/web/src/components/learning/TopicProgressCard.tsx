import {
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import {
  PROGRESS_ACTIVITY_WEIGHTS,
  type LearningProgressDTO,
  type TopicActivityKey,
} from '@preppilot/shared-types';
import { useUpdateTopicProgress } from '../../services/progressApi';

const ACTIVITY_LABELS: Array<{ key: TopicActivityKey; label: string }> = [
  { key: 'concept', label: 'Concept learning' },
  { key: 'examples', label: 'Examples studied' },
  { key: 'coding', label: 'Coding implementation' },
  { key: 'problems', label: 'Practice problems' },
  { key: 'notes', label: 'Notes written' },
  { key: 'revision', label: 'Revision completed' },
];

export function TopicProgressCard({
  pathSlug,
  topicId,
  progress,
}: {
  pathSlug: string;
  topicId: string;
  progress?: LearningProgressDTO;
}) {
  const mutation = useUpdateTopicProgress(pathSlug, topicId);
  const percentage = progress?.completionPercentage ?? 0;

  const handleToggle = (key: TopicActivityKey, checked: boolean) => {
    mutation.mutate({ [key]: checked });
  };

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography fontWeight={700} fontSize="0.9rem">
              Topic Progress
            </Typography>
            <Typography
              fontWeight={700}
              fontSize="0.88rem"
              sx={{
                color:
                  percentage >= 100
                    ? 'var(--pp-status-success-text)'
                    : 'var(--pp-text-primary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {percentage}%
            </Typography>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={percentage}
            aria-label={`Topic completion ${percentage}%`}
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

          <Stack spacing={0.25} sx={{ pt: 0.5 }}>
            {ACTIVITY_LABELS.map(({ key, label }) => {
              const checked = Boolean(progress?.activities[key]);
              return (
                <Stack
                  key={key}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={checked}
                        disabled={mutation.isPending}
                        onChange={(_e, isChecked) => handleToggle(key, isChecked)}
                      />
                    }
                    label={
                      <Typography variant="body2" fontSize="0.84rem">
                        {label}
                      </Typography>
                    }
                    sx={{ mr: 0 }}
                  />
                  <Box
                    component="span"
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'var(--pp-text-tertiary)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {PROGRESS_ACTIVITY_WEIGHTS[key]}%
                  </Box>
                </Stack>
              );
            })}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
