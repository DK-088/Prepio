import { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import breezyTheme from '@fullcalendar/react/themes/breezy';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import listPlugin from '@fullcalendar/react/list';
import interactionPlugin from '@fullcalendar/react/interaction';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/breezy/theme.css';
import '@fullcalendar/react/themes/breezy/palettes/emerald.css';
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
  Grid2,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type {
  CalendarTaskDTO,
  CalendarTaskPriority,
  CalendarTaskType,
} from '@preppilot/shared-types';
import { CheckCircle2, Play, Plus, Square, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { snackbar } from '../../app/store/snackbarStore';
import { useThemeStore } from '../../app/store/themeStore';
import {
  useActiveStudySession,
  useCalendarTasks,
  useCancelCalendarTask,
  useCompleteCalendarTask,
  useCreateCalendarTask,
  useOverdueTasks,
  useStudySessionActions,
  useUpdateCalendarTask,
} from '../../services/calendarApi';
import { getFullCalendarColors, getPaletteTokens } from '../../styles/colors';

function toLocalDatetimeValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CalendarPage() {
  const [searchParams] = useSearchParams();
  const topicIdParam = searchParams.get('topicId') ?? undefined;
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const fcColors = getFullCalendarColors(colorPalette, resolvedMode);
  const palette = getPaletteTokens(colorPalette, resolvedMode);

  const tasksQuery = useCalendarTasks();
  const overdueQuery = useOverdueTasks();
  const activeSessionQuery = useActiveStudySession();
  const createTask = useCreateCalendarTask();
  const updateTask = useUpdateCalendarTask();
  const completeTask = useCompleteCalendarTask();
  const cancelTask = useCancelCalendarTask();
  const sessionActions = useStudySessionActions();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<CalendarTaskDTO | null>(null);
  const [title, setTitle] = useState('');
  const [taskType, setTaskType] = useState<CalendarTaskType>('learn');
  const [priority, setPriority] = useState<CalendarTaskPriority>('medium');
  const [startLocal, setStartLocal] = useState(toLocalDatetimeValue(new Date().toISOString()));
  const [estimatedMinutes, setEstimatedMinutes] = useState('45');

  const [elapsedSec, setElapsedSec] = useState(0);
  const activeSession = activeSessionQuery.data;

  useEffect(() => {
    if (!activeSession) {
      setElapsedSec(0);
      return;
    }
    const update = () => {
      const diff = Math.max(
        0,
        Math.floor((Date.now() - new Date(activeSession.startedAt).getTime()) / 1000),
      );
      setElapsedSec(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [activeSession]);

  const openCreateModal = (initialIso?: string) => {
    setSelectedTask(null);
    setTitle('');
    setTaskType('learn');
    setPriority('medium');
    setStartLocal(toLocalDatetimeValue(initialIso ?? new Date().toISOString()));
    setEstimatedMinutes('45');
    setDialogOpen(true);
  };

  const openEditModal = (task: CalendarTaskDTO) => {
    setSelectedTask(task);
    setTitle(task.title);
    setTaskType(task.taskType);
    setPriority(task.priority);
    setStartLocal(toLocalDatetimeValue(task.scheduledStart));
    setEstimatedMinutes(String(task.estimatedMinutes));
    setDialogOpen(true);
  };

  const handleSaveTask = () => {
    if (!title.trim()) {
      snackbar.validation('Task title is required');
      return;
    }
    const mins = Number(estimatedMinutes);
    if (!Number.isInteger(mins) || mins < 5 || mins > 720) {
      snackbar.validation('Estimated minutes must be between 5 and 720');
      return;
    }
    const startDate = new Date(startLocal);
    if (Number.isNaN(startDate.getTime())) {
      snackbar.validation('Please choose a valid start date and time');
      return;
    }
    const endDate = new Date(startDate.getTime() + mins * 60_000);

    if (selectedTask) {
      updateTask.mutate(
        {
          id: selectedTask.id,
          input: {
            title: title.trim(),
            taskType,
            priority,
            estimatedMinutes: mins,
            scheduledStart: startDate.toISOString(),
            scheduledEnd: endDate.toISOString(),
          },
        },
        { onSuccess: () => setDialogOpen(false) },
      );
    } else {
      createTask.mutate(
        {
          title: title.trim(),
          taskType,
          priority,
          topicId: topicIdParam,
          estimatedMinutes: mins,
          scheduledStart: startDate.toISOString(),
          scheduledEnd: endDate.toISOString(),
        },
        { onSuccess: () => setDialogOpen(false) },
      );
    }
  };

  const tasks = tasksQuery.data ?? [];
  const overdueTasks = overdueQuery.data ?? [];

  const events = tasks
    .filter((t) => t.status !== 'cancelled')
    .map((t) => ({
      id: t.id,
      title: t.title,
      start: t.scheduledStart,
      end: t.scheduledEnd,
      backgroundColor:
        t.status === 'completed'
          ? palette.emerald
          : t.priority === 'high'
            ? palette.danger
            : palette.sidebarBg,
      borderColor: 'transparent',
      textColor: palette.sidebarText,
      extendedProps: { task: t },
    }));

  const formatTimer = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  return (
    <Stack spacing={2.5}>
      {/* Top Action & Study Timer Bar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          {activeSession ? (
            <>
              <Chip
                label={`Studying · ${formatTimer(elapsedSec)}`}
                sx={{
                  backgroundColor: 'var(--pp-status-success-bg)',
                  color: 'var(--pp-status-success-text)',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 700,
                }}
              />
              <Button
                size="small"
                variant="contained"
                startIcon={<Square size={14} />}
                onClick={() => sessionActions.stop.mutate({ id: activeSession.id })}
              >
                Stop & Save
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Trash2 size={14} />}
                onClick={() => sessionActions.discard.mutate(activeSession.id)}
              >
                Discard
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              startIcon={<Play size={15} />}
              onClick={() => sessionActions.start.mutate({ topicId: topicIdParam })}
            >
              Start Study Timer
            </Button>
          )}
        </Stack>

        <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => openCreateModal()}>
          Schedule Task
        </Button>
      </Stack>

      <Grid2 container spacing={2.5} alignItems="flex-start">
        {/* FullCalendar Main Card */}
        <Grid2 size={{ xs: 12, lg: 8.5 }}>
          <Card>
            <CardContent
              sx={{
                p: 2,
                '--fc-breezy-primary': palette.emerald,
                '--fc-breezy-primary-over': palette.emeraldHover,
                '--fc-breezy-primary-foreground': palette.emeraldText,
                '--fc-breezy-background': fcColors.pageBg,
                '--fc-breezy-popover': fcColors.pageBg,
                '--fc-breezy-popover-border': fcColors.border,
                '--fc-breezy-faint': palette.subtle,
                '--fc-breezy-muted': fcColors.todayBg,
                '--fc-breezy-strong': fcColors.border,
                '--fc-breezy-border': fcColors.border,
                '--fc-breezy-strong-border': palette.borderStrong,
                '--fc-breezy-foreground': fcColors.text,
                '--fc-breezy-strong-foreground': fcColors.text,
                '--fc-breezy-muted-foreground': palette.textSecondary,
                '--fc-breezy-faint-foreground': palette.textTertiary,
                '--fc-breezy-secondary': fcColors.pageBg,
                '--fc-breezy-secondary-over': palette.subtle,
                '--fc-breezy-secondary-border': palette.borderStrong,
                '--fc-breezy-secondary-foreground': fcColors.text,
                '--fc-breezy-event': palette.emerald,
                '--fc-breezy-event-contrast': palette.emeraldText,
                '--fc-breezy-today': fcColors.todayBg,
                color: fcColors.text,
              }}
            >
              <FullCalendar
                plugins={[breezyTheme, dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
                }}
                editable
                selectable
                height={580}
                events={events}
                select={(info) => openCreateModal(info.start.toISOString())}
                eventClick={(info) => {
                  const task = info.event.extendedProps.task as CalendarTaskDTO;
                  openEditModal(task);
                }}
                eventDrop={(info) => {
                  const newStart = info.event.start;
                  if (!newStart) {
                    info.revert();
                    return;
                  }
                  const newEnd = info.event.end ?? undefined;
                  updateTask.mutate(
                    {
                      id: info.event.id,
                      input: {
                        scheduledStart: newStart.toISOString(),
                        scheduledEnd: newEnd ? newEnd.toISOString() : undefined,
                      },
                    },
                    { onError: () => info.revert() },
                  );
                }}
              />
            </CardContent>
          </Card>
        </Grid2>

        {/* Overdue Tasks Right Card */}
        <Grid2 size={{ xs: 12, lg: 3.5 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography fontWeight={700} fontSize="0.92rem">
                    Overdue Tasks
                  </Typography>
                  <Chip
                    size="small"
                    label={overdueTasks.length}
                    sx={{
                      backgroundColor:
                        overdueTasks.length > 0
                          ? 'var(--pp-status-danger-bg)'
                          : 'var(--pp-status-success-bg)',
                      color:
                        overdueTasks.length > 0
                          ? 'var(--pp-status-danger-text)'
                          : 'var(--pp-status-success-text)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  />
                </Stack>

                {overdueTasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    You are all caught up. Missed tasks remain visible here until completed or
                    rescheduled.
                  </Typography>
                ) : (
                  overdueTasks.map((task) => (
                    <Box
                      key={task.id}
                      sx={{
                        p: 1.5,
                        borderRadius: '12px',
                        border: '1px solid var(--pp-border-default)',
                        backgroundColor: 'var(--pp-bg-subtle)',
                      }}
                    >
                      <Typography fontWeight={600} fontSize="0.86rem">
                        {task.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        {new Date(task.scheduledStart).toLocaleString()} · {task.estimatedMinutes}m
                      </Typography>
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<CheckCircle2 size={13} />}
                          onClick={() => completeTask.mutate(task.id)}
                        >
                          Done
                        </Button>
                        <Button size="small" variant="outlined" onClick={() => openEditModal(task)}>
                          Reschedule
                        </Button>
                      </Stack>
                    </Box>
                  ))
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      {/* Create / Edit Task Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{selectedTask ? 'Edit Study Task' : 'Schedule Study Task'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              autoFocus
              label="Task Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Task Type"
              value={taskType}
              onChange={(e) => setTaskType(e.target.value as CalendarTaskType)}
              fullWidth
            >
              <MenuItem value="learn">Learn</MenuItem>
              <MenuItem value="read">Read</MenuItem>
              <MenuItem value="coding">Coding</MenuItem>
              <MenuItem value="notes">Notes</MenuItem>
              <MenuItem value="revision">Revision</MenuItem>
              <MenuItem value="mock_interview">Mock Interview</MenuItem>
              <MenuItem value="custom">Custom</MenuItem>
            </TextField>
            <TextField
              select
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as CalendarTaskPriority)}
              fullWidth
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </TextField>
            <TextField
              label="Start Date & Time"
              type="datetime-local"
              value={startLocal}
              onChange={(e) => setStartLocal(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="Estimated Minutes"
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              slotProps={{ htmlInput: { min: 5, max: 720, step: 5 } }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
          <Box>
            {selectedTask && selectedTask.status !== 'completed' && (
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  color="success"
                  onClick={() => {
                    completeTask.mutate(selectedTask.id);
                    setDialogOpen(false);
                  }}
                >
                  Complete
                </Button>
                <Button
                  size="small"
                  color="error"
                  onClick={() => {
                    cancelTask.mutate(selectedTask.id);
                    setDialogOpen(false);
                  }}
                >
                  Cancel Task
                </Button>
              </Stack>
            )}
          </Box>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
            <Button variant="contained" onClick={handleSaveTask}>
              {selectedTask ? 'Save' : 'Schedule'}
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
