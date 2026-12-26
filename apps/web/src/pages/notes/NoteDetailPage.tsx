import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import type { TipTapDoc } from '@preppilot/shared-types';
import { ArrowLeft, Star, Trash2 } from 'lucide-react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { snackbar } from '../../app/store/snackbarStore';
import { NoteEditor } from '../../components/notes/NoteEditor';
import { ApiClientError } from '../../services/apiClient';
import { notesApi, useDeleteNote, useNote } from '../../services/notesApi';

type SaveState = 'saved' | 'unsaved' | 'saving' | 'error' | 'conflict';

export function NoteDetailPage() {
  const { noteId } = useParams();
  const navigate = useNavigate();
  const noteQuery = useNote(noteId);
  const deleteNote = useDeleteNote();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState<TipTapDoc>({ type: 'doc', content: [{ type: 'paragraph' }] });
  const [tagsText, setTagsText] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('saved');

  const versionRef = useRef(1);
  const initializedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (noteQuery.data && !initializedRef.current) {
      setTitle(noteQuery.data.title);
      setContent(noteQuery.data.content);
      setTagsText(noteQuery.data.tags.join(', '));
      setIsFavorite(noteQuery.data.isFavorite);
      versionRef.current = noteQuery.data.version;
      initializedRef.current = true;
    }
  }, [noteQuery.data]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState === 'unsaved' || saveState === 'saving') {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [saveState]);

  const performSave = useCallback(
    async (payload: {
      title: string;
      content: TipTapDoc;
      tags: string[];
      isFavorite: boolean;
    }) => {
      if (!noteId || !payload.title.trim()) return;
      setSaveState('saving');
      try {
        const updated = await notesApi.updateNote(noteId, {
          ...payload,
          title: payload.title.trim(),
          expectedVersion: versionRef.current,
        });
        versionRef.current = updated.version;
        setSaveState('saved');
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 409) {
          setSaveState('conflict');
          snackbar.warning('Note was updated elsewhere. Reload to get the latest version.');
        } else {
          setSaveState('error');
          snackbar.error(err instanceof ApiClientError ? err.message : 'Autosave failed');
        }
      }
    },
    [noteId],
  );

  const scheduleAutosave = useCallback(
    (next: { title: string; content: TipTapDoc; tagsText: string; isFavorite: boolean }) => {
      setSaveState('unsaved');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const tags = next.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        void performSave({
          title: next.title,
          content: next.content,
          tags,
          isFavorite: next.isFavorite,
        });
      }, 1200);
    },
    [performSave],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (noteQuery.isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton width={200} height={32} />
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: '16px' }} />
      </Stack>
    );
  }

  if (noteQuery.isError || !noteQuery.data) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography fontWeight={600} sx={{ mb: 1.5, color: 'var(--pp-status-danger-text)' }}>
            Note not found
          </Typography>
          <Button component={RouterLink} to="/notes" variant="outlined" startIcon={<ArrowLeft size={16} />}>
            Back to Notes
          </Button>
        </CardContent>
      </Card>
    );
  }

  const badgeMap: Record<SaveState, { label: string; bg: string; text: string }> = {
    saved: { label: 'Saved', bg: 'var(--pp-status-success-bg)', text: 'var(--pp-status-success-text)' },
    unsaved: { label: 'Unsaved', bg: 'var(--pp-status-warning-bg)', text: 'var(--pp-status-warning-text)' },
    saving: { label: 'Saving…', bg: 'var(--pp-status-info-bg)', text: 'var(--pp-status-info-text)' },
    error: { label: 'Save error', bg: 'var(--pp-status-danger-bg)', text: 'var(--pp-status-danger-text)' },
    conflict: { label: 'Conflict', bg: 'var(--pp-status-danger-bg)', text: 'var(--pp-status-danger-text)' },
  };
  const badge = badgeMap[saveState];

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 940 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between" flexWrap="wrap">
        <Button
          component={RouterLink}
          to="/notes"
          variant="outlined"
          size="small"
          startIcon={<ArrowLeft size={15} />}
        >
          All Notes
        </Button>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip size="small" label={badge.label} sx={{ backgroundColor: badge.bg, color: badge.text }} />
          <Tooltip title={isFavorite ? 'Remove favorite' : 'Mark favorite'}>
            <IconButton
              aria-label={isFavorite ? 'Remove favorite' : 'Mark favorite'}
              onClick={() => {
                const nextFav = !isFavorite;
                setIsFavorite(nextFav);
                scheduleAutosave({ title, content, tagsText, isFavorite: nextFav });
              }}
              sx={{ color: isFavorite ? 'var(--pp-accent-gold)' : 'var(--pp-text-secondary)' }}
            >
              <Star size={18} fill={isFavorite ? 'currentColor' : 'none'} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete note">
            <IconButton
              aria-label="Delete note"
              onClick={() => {
                deleteNote.mutate(noteId!, {
                  onSuccess: () => navigate('/notes', { replace: true }),
                });
              }}
              sx={{ color: 'var(--pp-status-danger-text)' }}
            >
              <Trash2 size={18} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Card>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack spacing={2}>
            <TextField
              label="Note Title"
              value={title}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setTitle(nextTitle);
                scheduleAutosave({ title: nextTitle, content, tagsText, isFavorite });
              }}
              fullWidth
            />

            <TextField
              size="small"
              label="Tags (comma-separated)"
              placeholder="dsa, arrays, interview"
              value={tagsText}
              onChange={(e) => {
                const nextTags = e.target.value;
                setTagsText(nextTags);
                scheduleAutosave({ title, content, tagsText: nextTags, isFavorite });
              }}
              fullWidth
            />

            <Box>
              <NoteEditor
                initialContent={noteQuery.data.content}
                onChange={(nextDoc) => {
                  setContent(nextDoc);
                  scheduleAutosave({ title, content: nextDoc, tagsText, isFavorite });
                }}
              />
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
