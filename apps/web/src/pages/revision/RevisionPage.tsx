import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import type { RevisionRating, RevisionTaskDTO } from '@preppilot/shared-types';
import { RefreshCw, SkipForward } from 'lucide-react';
import { useCompleteRevision, useRevisions, useSkipRevision } from '../../services/dashboardApi';

const RATINGS: Array<{ value: RevisionRating; label: string; hint: string }> = [
  { value: 'difficult', label: 'Difficult', hint: 'Review in 1 day' },
  { value: 'medium', label: 'Medium', hint: 'Review in 3 days' },
  { value: 'easy', label: 'Easy', hint: 'Review in 7 days' },
  { value: 'very_easy', label: 'Very Easy', hint: 'Review in 14+ days' },
];

export function RevisionPage() {
  const [bucket, setBucket] = useState<'due' | 'upcoming' | 'all'>('due');
  const [selected, setSelected] = useState<RevisionTaskDTO | null>(null);
  const [rating, setRating] = useState<RevisionRating>('easy');
  const [notes, setNotes] = useState('');

  const { data: items, isLoading } = useRevisions(bucket);
  const completeMutation = useCompleteRevision();
  const skipMutation = useSkipRevision();

  const tasks = items ?? [];

  const handleConfirm = () => {
    if (!selected) return;
    completeMutation.mutate(
      { id: selected.id, difficultyRating: rating, notes: notes.trim() || undefined },
      {
        onSuccess: () => {
          setSelected(null);
          setNotes('');
        },
      },
    );
  };

  return (
    <Stack spacing={2.5}>
      <Card>
        <Tabs
          value={bucket}
          onChange={(_e, val: 'due' | 'upcoming' | 'all') => setBucket(val)}
          sx={{ px: 2, borderBottom: '1px solid var(--pp-border-default)' }}
        >
          <Tab value="due" label="Due Now" />
          <Tab value="upcoming" label="Upcoming" />
          <Tab value="all" label="All History" />
        </Tabs>

        <CardContent sx={{ p: 2.5 }}>
          {isLoading ? (
            <Typography variant="body2" color="text.secondary">
              Loading revision tasks…
            </Typography>
          ) : tasks.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h2" gutterBottom>
                No revision tasks here
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Completing a DSA topic automatically schedules your first spaced revision.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {tasks.map((task) => (
                <Stack
                  key={task.id}
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.5}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    border: '1px solid var(--pp-border-default)',
                    backgroundColor: 'var(--pp-bg-subtle)',
                  }}
                >
                  <Box>
                    <Typography fontWeight={700} fontSize="0.95rem">
                      {task.topicTitle ?? task.problemTitle ?? 'Revision Item'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Due: {new Date(task.dueAt).toLocaleDateString()} · Interval:{' '}
                      {task.intervalDays}d · Reviews: {task.repetitionCount}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      size="small"
                      label={task.isOverdue ? 'Overdue' : task.status}
                      sx={{
                        textTransform: 'capitalize',
                        backgroundColor: task.isOverdue
                          ? 'var(--pp-status-danger-bg)'
                          : task.status === 'completed'
                            ? 'var(--pp-status-success-bg)'
                            : 'var(--pp-status-info-bg)',
                        color: task.isOverdue
                          ? 'var(--pp-status-danger-text)'
                          : task.status === 'completed'
                            ? 'var(--pp-status-success-text)'
                            : 'var(--pp-status-info-text)',
                      }}
                    />
                    {task.status === 'pending' && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<RefreshCw size={14} />}
                          onClick={() => {
                            setSelected(task);
                            setRating('easy');
                            setNotes('');
                          }}
                        >
                          Revise
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<SkipForward size={14} />}
                          onClick={() => skipMutation.mutate(task.id)}
                        >
                          Skip
                        </Button>
                      </>
                    )}
                  </Stack>
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="xs">
        <DialogTitle>Rate Your Recall</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              How well did you recall <strong>{selected?.topicTitle ?? 'this topic'}</strong>?
            </Typography>
            <Stack spacing={1}>
              {RATINGS.map((r) => {
                const active = rating === r.value;
                return (
                  <Button
                    key={r.value}
                    variant={active ? 'contained' : 'outlined'}
                    onClick={() => setRating(r.value)}
                    sx={{ justifyContent: 'space-between', px: 2 }}
                  >
                    <span>{r.label}</span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>{r.hint}</span>
                  </Button>
                );
              })}
            </Stack>
            <TextField
              label="Optional reflection notes"
              multiline
              minRows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleConfirm} disabled={completeMutation.isPending}>
            Complete & Schedule Next
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
