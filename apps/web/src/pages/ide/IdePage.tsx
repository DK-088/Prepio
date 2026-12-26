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
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import type { CodeRunDTO } from '@preppilot/shared-types';
import { Play, RotateCcw, Save, Trash2 } from 'lucide-react';
import { snackbar } from '../../app/store/snackbarStore';
import { CodeEditorPanel } from '../../components/editor/CodeEditorPanel';
import {
  useCreateSnippet,
  useDeleteSnippet,
  useRunCode,
  useSnippets,
} from '../../services/ideApi';

const JS_STARTER = `// Prepio JavaScript Playground
function solve(input) {
  return input.trim() || 'Hello, Prepio!';
}

// Replace or read stdin depending on your execution runner
console.log(solve('Prepio'));
`;

export function IdePage() {
  const [sourceCode, setSourceCode] = useState(JS_STARTER);
  const [stdin, setStdin] = useState('');
  const [tab, setTab] = useState(0);
  const [lastRun, setLastRun] = useState<CodeRunDTO | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState('');

  const runMutation = useRunCode();
  const snippetsQuery = useSnippets();
  const createSnippet = useCreateSnippet();
  const deleteSnippet = useDeleteSnippet();

  const handleRun = () => {
    if (!sourceCode.trim()) {
      snackbar.validation('Source code cannot be empty');
      return;
    }
    runMutation.mutate(
      { language: 'javascript', sourceCode, stdin: stdin || undefined },
      {
        onSuccess: (run) => {
          setLastRun(run);
          setTab(1);
        },
      },
    );
  };

  const handleReset = () => {
    setSourceCode(JS_STARTER);
    setStdin('');
    snackbar.info('Editor reset to starter template');
  };

  const handleSaveSnippet = () => {
    if (!snippetTitle.trim()) {
      snackbar.validation('Snippet title is required');
      return;
    }
    createSnippet.mutate(
      { title: snippetTitle.trim(), language: 'javascript', sourceCode },
      {
        onSuccess: () => {
          setSnippetTitle('');
          setSaveOpen(false);
        },
      },
    );
  };

  const snippets = snippetsQuery.data ?? [];

  return (
    <Stack spacing={2.5}>
      {/* Toolbar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            size="small"
            label="JavaScript"
            sx={{
              backgroundColor: 'var(--pp-bg-icon-tint)',
              color: 'var(--pp-icon-kpi)',
              fontWeight: 600,
            }}
          />
          {lastRun?.simulated && (
            <Chip
              size="small"
              label="Simulated Output"
              sx={{
                backgroundColor: 'var(--pp-status-warning-bg)',
                color: 'var(--pp-status-warning-text)',
              }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<RotateCcw size={15} />} onClick={handleReset}>
            Reset
          </Button>
          <Button
            variant="outlined"
            startIcon={<Save size={15} />}
            onClick={() => setSaveOpen(true)}
          >
            Save Snippet
          </Button>
          <Button
            variant="contained"
            startIcon={<Play size={15} />}
            onClick={handleRun}
            disabled={runMutation.isPending}
          >
            {runMutation.isPending ? 'Running…' : 'Run Code'}
          </Button>
        </Stack>
      </Stack>

      <Grid2 container spacing={2.5} alignItems="stretch">
        {/* Editor Pane */}
        <Grid2 size={{ xs: 12, lg: 7.5 }}>
          <CodeEditorPanel value={sourceCode} onChange={setSourceCode} height="520px" />
        </Grid2>

        {/* I/O & Snippets Pane */}
        <Grid2 size={{ xs: 12, lg: 4.5 }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Tabs
              value={tab}
              onChange={(_e, val: number) => setTab(val)}
              sx={{ px: 1.5, borderBottom: '1px solid var(--pp-border-default)' }}
            >
              <Tab label="Input" />
              <Tab label="Output" />
              <Tab label={`Snippets (${snippets.length})`} />
            </Tabs>

            <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
              {tab === 0 && (
                <TextField
                  multiline
                  minRows={16}
                  placeholder="Optional standard input (stdin)…"
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  fullWidth
                  slotProps={{
                    input: {
                      sx: {
                        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                        fontSize: '0.84rem',
                      },
                    },
                  }}
                />
              )}

              {tab === 1 && (
                <Stack spacing={1.5} sx={{ flex: 1 }}>
                  {lastRun ? (
                    <>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Chip
                          size="small"
                          label={lastRun.status.replace(/_/g, ' ')}
                          sx={{
                            textTransform: 'capitalize',
                            backgroundColor:
                              lastRun.status === 'completed'
                                ? 'var(--pp-status-success-bg)'
                                : 'var(--pp-status-danger-bg)',
                            color:
                              lastRun.status === 'completed'
                                ? 'var(--pp-status-success-text)'
                                : 'var(--pp-status-danger-text)',
                          }}
                        />
                        {lastRun.runtimeMs !== undefined && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {lastRun.runtimeMs} ms
                          </Typography>
                        )}
                        {lastRun.memoryKb !== undefined && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {lastRun.memoryKb} KB
                          </Typography>
                        )}
                      </Stack>

                      <Box
                        component="pre"
                        sx={{
                          m: 0,
                          p: 2,
                          flex: 1,
                          minHeight: 320,
                          borderRadius: '12px',
                          backgroundColor: 'var(--pp-code-bg)',
                          color: 'var(--pp-code-text)',
                          border: '1px solid var(--pp-code-border)',
                          overflowX: 'auto',
                          whiteSpace: 'pre-wrap',
                          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                          fontSize: '0.82rem',
                        }}
                      >
                        {lastRun.stdout || lastRun.stderr || lastRun.compileOutput || '(no output)'}
                      </Box>
                    </>
                  ) : (
                    <Box sx={{ p: 3, textAlign: 'center', color: 'var(--pp-text-secondary)' }}>
                      <Typography variant="body2">
                        Click <strong>Run Code</strong> to execute via the isolated runner.
                      </Typography>
                    </Box>
                  )}
                </Stack>
              )}

              {tab === 2 && (
                <Box sx={{ flex: 1, overflowY: 'auto' }}>
                  {snippets.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                      No saved snippets yet.
                    </Typography>
                  ) : (
                    <List disablePadding>
                      {snippets.map((snippet) => (
                        <ListItemButton
                          key={snippet.id}
                          onClick={() => {
                            setSourceCode(snippet.sourceCode);
                            snackbar.info(`Loaded "${snippet.title}"`);
                          }}
                          sx={{ borderRadius: '10px', mb: 0.5 }}
                        >
                          <ListItemText
                            primary={snippet.title}
                            secondary={new Date(snippet.updatedAt).toLocaleDateString()}
                            primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 600 }}
                            secondaryTypographyProps={{ fontSize: '0.72rem' }}
                          />
                          <IconButton
                            size="small"
                            aria-label={`Delete ${snippet.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSnippet.mutate(snippet.id);
                            }}
                          >
                            <Trash2 size={14} />
                          </IconButton>
                        </ListItemButton>
                      ))}
                    </List>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      {/* Save Snippet Dialog */}
      <Dialog open={saveOpen} onClose={() => setSaveOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Save Code Snippet</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Snippet title"
            value={snippetTitle}
            onChange={(e) => setSnippetTitle(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveSnippet} disabled={createSnippet.isPending}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
