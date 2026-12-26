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
  Grid2,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { BookMarked, FolderPlus, Plus, Search, Star, StickyNote, Trash2 } from 'lucide-react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { snackbar } from '../../app/store/snackbarStore';
import {
  useCreateNote,
  useCreateNotebook,
  useDeleteNotebook,
  useNotebooks,
  useNotes,
} from '../../services/notesApi';

export function NotesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const topicIdParam = searchParams.get('topicId') ?? undefined;

  const [selectedNotebookId, setSelectedNotebookId] = useState<string | undefined>(undefined);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [searchText, setSearchText] = useState('');

  const [nbDialogOpen, setNbDialogOpen] = useState(false);
  const [nbTitle, setNbTitle] = useState('');

  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteNotebookId, setNoteNotebookId] = useState('');

  const notebooksQuery = useNotebooks();
  const notesQuery = useNotes({
    notebookId: selectedNotebookId,
    topicId: topicIdParam,
    isFavorite: favoritesOnly ? true : undefined,
    q: searchText.trim() || undefined,
    page: 1,
    limit: 30,
  });

  const createNotebook = useCreateNotebook();
  const deleteNotebook = useDeleteNotebook();
  const createNote = useCreateNote();

  const notebooks = notebooksQuery.data ?? [];
  const notes = notesQuery.data?.items ?? [];

  const handleCreateNotebook = () => {
    if (!nbTitle.trim()) {
      snackbar.validation('Notebook title is required');
      return;
    }
    createNotebook.mutate(
      { title: nbTitle.trim() },
      {
        onSuccess: (created) => {
          setNbTitle('');
          setNbDialogOpen(false);
          setSelectedNotebookId(created.id);
        },
      },
    );
  };

  const handleOpenNewNote = () => {
    if (notebooks.length === 0) {
      snackbar.warning('Create a notebook first to organize your notes');
      setNbDialogOpen(true);
      return;
    }
    setNoteNotebookId(selectedNotebookId ?? notebooks[0]!.id);
    setNoteTitle('');
    setNoteDialogOpen(true);
  };

  const handleCreateNote = () => {
    if (!noteTitle.trim()) {
      snackbar.validation('Note title is required');
      return;
    }
    createNote.mutate(
      {
        notebookId: noteNotebookId,
        topicId: topicIdParam,
        title: noteTitle.trim(),
        content: { type: 'doc', content: [{ type: 'paragraph' }] },
        tags: [],
        isFavorite: false,
      },
      {
        onSuccess: (created) => {
          setNoteDialogOpen(false);
          navigate(`/notes/${created.id}`);
        },
      },
    );
  };

  return (
    <Stack spacing={2.5}>
      {/* Toolbar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <TextField
          size="small"
          placeholder="Search notes by title, content, or tag…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} />
                </InputAdornment>
              ),
              sx: { borderRadius: '9999px' },
            },
          }}
          sx={{ width: { xs: '100%', sm: 340 } }}
        />
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<FolderPlus size={16} />}
            onClick={() => setNbDialogOpen(true)}
          >
            New Notebook
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={handleOpenNewNote}
          >
            New Note
          </Button>
        </Stack>
      </Stack>

      <Grid2 container spacing={2.5} alignItems="flex-start">
        {/* Notebooks Panel */}
        <Grid2 size={{ xs: 12, md: 3.5 }}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography fontWeight={700} fontSize="0.88rem" sx={{ px: 1, mb: 1 }}>
                Notebooks
              </Typography>
              <List disablePadding>
                <ListItemButton
                  selected={!selectedNotebookId && !favoritesOnly}
                  onClick={() => {
                    setSelectedNotebookId(undefined);
                    setFavoritesOnly(false);
                  }}
                  sx={{ borderRadius: '10px', mb: 0.5 }}
                >
                  <ListItemText
                    primary="All Notes"
                    primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500 }}
                  />
                </ListItemButton>
                <ListItemButton
                  selected={favoritesOnly}
                  onClick={() => {
                    setSelectedNotebookId(undefined);
                    setFavoritesOnly(true);
                  }}
                  sx={{ borderRadius: '10px', mb: 0.5 }}
                >
                  <Star size={15} style={{ marginRight: 8 }} />
                  <ListItemText
                    primary="Favorites"
                    primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500 }}
                  />
                </ListItemButton>
                {notebooks.map((nb) => (
                  <ListItemButton
                    key={nb.id}
                    selected={selectedNotebookId === nb.id}
                    onClick={() => {
                      setSelectedNotebookId(nb.id);
                      setFavoritesOnly(false);
                    }}
                    sx={{ borderRadius: '10px', mb: 0.5 }}
                  >
                    <BookMarked size={15} style={{ marginRight: 8, flexShrink: 0 }} />
                    <ListItemText
                      primary={nb.title}
                      secondary={`${nb.noteCount} note${nb.noteCount === 1 ? '' : 's'}`}
                      primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 500, noWrap: true }}
                      secondaryTypographyProps={{ fontSize: '0.72rem' }}
                    />
                    <IconButton
                      size="small"
                      aria-label={`Delete ${nb.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotebook.mutate({ id: nb.id, cascade: nb.noteCount > 0 });
                        if (selectedNotebookId === nb.id) setSelectedNotebookId(undefined);
                      }}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </ListItemButton>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid2>

        {/* Notes List */}
        <Grid2 size={{ xs: 12, md: 8.5 }}>
          {notesQuery.isLoading ? (
            <Stack spacing={1.5}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rounded" height={96} sx={{ borderRadius: '16px' }} />
              ))}
            </Stack>
          ) : notes.length === 0 ? (
            <Card>
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '9999px',
                    backgroundColor: 'var(--pp-bg-icon-tint)',
                    color: 'var(--pp-icon-kpi)',
                    display: 'grid',
                    placeItems: 'center',
                    mx: 'auto',
                    mb: 1.5,
                  }}
                >
                  <StickyNote size={22} />
                </Box>
                <Typography variant="h2" gutterBottom>
                  No notes found
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Capture key patterns, complexity notes, and interview takeaways here.
                </Typography>
                <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleOpenNewNote}>
                  Create First Note
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Grid2 container spacing={2}>
              {notes.map((note) => (
                <Grid2 key={note.id} size={{ xs: 12, sm: 6 }}>
                  <Card
                    component={RouterLink}
                    to={`/notes/${note.id}`}
                    sx={{
                      display: 'block',
                      height: '100%',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'border-color 150ms ease',
                      '&:hover': { borderColor: 'var(--pp-accent-emerald)' },
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack spacing={1}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography fontWeight={700} fontSize="0.95rem" noWrap>
                            {note.title}
                          </Typography>
                          {note.isFavorite && (
                            <Box sx={{ color: 'var(--pp-accent-gold)', flexShrink: 0 }}>
                              <Star size={16} fill="currentColor" />
                            </Box>
                          )}
                        </Stack>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            minHeight: 40,
                          }}
                        >
                          {note.excerpt || 'Empty note'}
                        </Typography>
                        {note.tags.length > 0 && (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {note.tags.slice(0, 4).map((tag) => (
                              <Chip
                                key={tag}
                                size="small"
                                label={tag}
                                sx={{
                                  height: 22,
                                  fontSize: '0.7rem',
                                  backgroundColor: 'var(--pp-bg-subtle)',
                                  color: 'var(--pp-text-secondary)',
                                }}
                              />
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid2>
              ))}
            </Grid2>
          )}
        </Grid2>
      </Grid2>

      {/* New Notebook Dialog */}
      <Dialog open={nbDialogOpen} onClose={() => setNbDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>New Notebook</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Notebook title"
            value={nbTitle}
            onChange={(e) => setNbTitle(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNbDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateNotebook} disabled={createNotebook.isPending}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* New Note Dialog */}
      <Dialog open={noteDialogOpen} onClose={() => setNoteDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>New Note</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Note title"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNoteDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateNote} disabled={createNote.isPending}>
            Create & Open
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
