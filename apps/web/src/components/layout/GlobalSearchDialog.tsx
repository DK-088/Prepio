import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { GlobalSearchResultDTO } from '@preppilot/shared-types';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../../services/dashboardApi';

export function GlobalSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResultDTO | null>(null);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(() => {
      void dashboardApi
        .search(query.trim())
        .then(setResults)
        .catch(() => setResults(null));
    }, 250);
    return () => clearTimeout(timer);
  }, [open, query]);

  const go = (path: string) => {
    setQuery('');
    setResults(null);
    onClose();
    navigate(path);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogContent sx={{ p: 2 }}>
        <Stack spacing={2}>
          <TextField
            autoFocus
            placeholder="Search roadmaps, topics, problems, or notes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {results && (
            <List disablePadding>
              {results.paths.map((p) => (
                <ListItemButton key={p.id} onClick={() => go(`/roadmaps/${p.slug}`)}>
                  <ListItemText primary={p.title} secondary="Learning Path" />
                </ListItemButton>
              ))}
              {results.topics.map((t) => (
                <ListItemButton key={t.id} onClick={() => go(`/learn/${t.pathSlug}/${t.slug}`)}>
                  <ListItemText primary={t.title} secondary="Topic" />
                </ListItemButton>
              ))}
              {results.problems.map((p) => (
                <ListItemButton key={p.id} onClick={() => go(`/practice/${p.slug}`)}>
                  <ListItemText primary={p.title} secondary={`Problem · ${p.difficulty}`} />
                </ListItemButton>
              ))}
              {results.notes.map((n) => (
                <ListItemButton key={n.id} onClick={() => go(`/notes/${n.id}`)}>
                  <ListItemText primary={n.title} secondary="Note" />
                </ListItemButton>
              ))}
              {results.paths.length === 0 &&
                results.topics.length === 0 &&
                results.problems.length === 0 &&
                results.notes.length === 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                    No matches found for &ldquo;{query}&rdquo;
                  </Typography>
                )}
            </List>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
