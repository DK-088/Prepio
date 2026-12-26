import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid2,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import type { SubmissionDTO } from '@preppilot/shared-types';
import { ArrowLeft, Play, Send } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { snackbar } from '../../app/store/snackbarStore';
import { CodeEditorPanel } from '../../components/editor/CodeEditorPanel';
import { CodeBlock } from '../../components/learning/CodeBlock';
import { useRunCode } from '../../services/ideApi';
import {
  useProblem,
  useProblemEditorial,
  useProblemSubmissions,
  useSubmitSolution,
} from '../../services/problemsApi';

export function ProblemDetailPage() {
  const { problemSlug } = useParams();
  const problemQuery = useProblem(problemSlug);
  const [code, setCode] = useState('');
  const [tab, setTab] = useState(0);
  const [lastSub, setLastSub] = useState<SubmissionDTO | null>(null);
  const [runOutput, setRunOutput] = useState<string | null>(null);

  const problem = problemQuery.data;
  const editorialQuery = useProblemEditorial(problemSlug, tab === 2);
  const submissionsQuery = useProblemSubmissions(problem?.id);
  const runMutation = useRunCode();
  const submitMutation = useSubmitSolution(problemSlug ?? '', problem?.id ?? '');

  useEffect(() => {
    if (problem && !code) {
      const jsStarter = problem.starterCode.find((s) => s.language === 'javascript')?.code ?? '';
      setCode(jsStarter);
    }
  }, [problem, code]);

  if (problemQuery.isLoading) {
    return <Skeleton variant="rounded" height={520} sx={{ borderRadius: '16px' }} />;
  }

  if (problemQuery.isError || !problem) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography fontWeight={600} gutterBottom>
            Problem not found
          </Typography>
          <Button component={RouterLink} to="/practice" variant="outlined" startIcon={<ArrowLeft size={16} />}>
            Back to Practice
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleRunSample = () => {
    if (!code.trim()) {
      snackbar.validation('Source code cannot be empty');
      return;
    }
    const sampleStdin = problem.examples[0]?.input ?? '';
    runMutation.mutate(
      { language: 'javascript', sourceCode: code, stdin: sampleStdin },
      {
        onSuccess: (res) => {
          setRunOutput(res.stdout || res.stderr || res.compileOutput || '(no output)');
        },
      },
    );
  };

  const handleSubmit = () => {
    if (!code.trim()) {
      snackbar.validation('Source code cannot be empty');
      return;
    }
    submitMutation.mutate(
      { language: 'javascript', sourceCode: code },
      {
        onSuccess: (sub) => {
          setLastSub(sub);
          setRunOutput(sub.publicResult ?? null);
        },
      },
    );
  };

  const submissions = submissionsQuery.data ?? [];

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between" flexWrap="wrap">
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            component={RouterLink}
            to="/practice"
            variant="outlined"
            size="small"
            startIcon={<ArrowLeft size={15} />}
          >
            Problems
          </Button>
          <Typography variant="h2" fontWeight={700}>
            {problem.title}
          </Typography>
          <Chip
            size="small"
            label={problem.difficulty}
            sx={{
              textTransform: 'capitalize',
              backgroundColor: 'var(--pp-bg-icon-tint)',
              color: 'var(--pp-icon-kpi)',
            }}
          />
          {problem.userStatus === 'solved' && (
            <Chip
              size="small"
              label="Solved"
              sx={{
                backgroundColor: 'var(--pp-status-success-bg)',
                color: 'var(--pp-status-success-text)',
              }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<Play size={15} />}
            onClick={handleRunSample}
            disabled={runMutation.isPending}
          >
            {runMutation.isPending ? 'Running…' : 'Run Sample'}
          </Button>
          <Button
            variant="contained"
            startIcon={<Send size={15} />}
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? 'Submitting…' : 'Submit'}
          </Button>
        </Stack>
      </Stack>

      <Grid2 container spacing={2.5} alignItems="stretch">
        {/* Problem Description Left Pane */}
        <Grid2 size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: '100%' }}>
            <Tabs
              value={tab}
              onChange={(_e, val: number) => setTab(val)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ px: 1, borderBottom: '1px solid var(--pp-border-default)' }}
            >
              <Tab label="Description" />
              <Tab label="Hints" />
              <Tab label="Editorial" />
              <Tab label={`Submissions (${submissions.length})`} />
            </Tabs>

            <CardContent sx={{ p: 2.5 }}>
              {tab === 0 && (
                <Stack spacing={2}>
                  <Typography fontSize="0.93rem" lineHeight={1.7}>
                    {problem.statement}
                  </Typography>

                  {problem.examples.map((ex, i) => (
                    <Box
                      key={i}
                      sx={{
                        p: 1.75,
                        borderRadius: '12px',
                        backgroundColor: 'var(--pp-bg-subtle)',
                        border: '1px solid var(--pp-border-default)',
                        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                        fontSize: '0.8rem',
                      }}
                    >
                      <Typography fontWeight={700} fontSize="0.8rem" sx={{ mb: 0.5 }}>
                        Example {i + 1}
                      </Typography>
                      <Box>
                        <strong>Input:</strong> {ex.input}
                      </Box>
                      <Box>
                        <strong>Output:</strong> {ex.output}
                      </Box>
                      {ex.explanation && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                          {ex.explanation}
                        </Typography>
                      )}
                    </Box>
                  ))}

                  {problem.constraints.length > 0 && (
                    <Box>
                      <Typography fontWeight={700} fontSize="0.86rem" sx={{ mb: 0.5 }}>
                        Constraints
                      </Typography>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {problem.constraints.map((c, idx) => (
                          <Typography key={idx} component="li" variant="body2" color="text.secondary">
                            {c}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Stack>
              )}

              {tab === 1 && (
                <Stack spacing={1.5}>
                  {problem.hints.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No hints available for this problem.
                    </Typography>
                  ) : (
                    problem.hints.map((h) => (
                      <Box
                        key={h.order}
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          backgroundColor: 'var(--pp-status-info-bg)',
                          color: 'var(--pp-status-info-text)',
                        }}
                      >
                        <Typography fontWeight={700} fontSize="0.82rem" sx={{ mb: 0.25 }}>
                          Hint {h.order}
                        </Typography>
                        <Typography variant="body2">{h.content}</Typography>
                      </Box>
                    ))
                  )}
                </Stack>
              )}

              {tab === 2 && (
                <Stack spacing={2}>
                  {editorialQuery.isLoading ? (
                    <Skeleton height={160} />
                  ) : editorialQuery.data ? (
                    <>
                      <Typography variant="body2" lineHeight={1.7}>
                        {editorialQuery.data.explanation}
                      </Typography>
                      {editorialQuery.data.solutions.map((s, idx) => (
                        <Box key={idx}>
                          <CodeBlock
                            code={s.code}
                            language={s.language}
                            title={`Time: ${s.timeComplexity ?? '-'} · Space: ${s.spaceComplexity ?? '-'}`}
                          />
                        </Box>
                      ))}
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Editorial unavailable.
                    </Typography>
                  )}
                </Stack>
              )}

              {tab === 3 && (
                <Stack spacing={1}>
                  {submissions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No submissions yet.
                    </Typography>
                  ) : (
                    submissions.map((sub) => (
                      <Box
                        key={sub.id}
                        sx={{
                          p: 1.5,
                          borderRadius: '10px',
                          border: '1px solid var(--pp-border-default)',
                          backgroundColor: 'var(--pp-bg-subtle)',
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Chip
                            size="small"
                            label={sub.status.replace(/_/g, ' ')}
                            sx={{
                              textTransform: 'capitalize',
                              backgroundColor:
                                sub.status === 'accepted'
                                  ? 'var(--pp-status-success-bg)'
                                  : 'var(--pp-status-danger-bg)',
                              color:
                                sub.status === 'accepted'
                                  ? 'var(--pp-status-success-text)'
                                  : 'var(--pp-status-danger-text)',
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {sub.passedTestCases ?? 0}/{sub.totalTestCases ?? 0} passed
                          </Typography>
                        </Stack>
                        {sub.publicResult && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                            {sub.publicResult}
                          </Typography>
                        )}
                      </Box>
                    ))
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid2>

        {/* Monaco Right Pane */}
        <Grid2 size={{ xs: 12, lg: 7 }}>
          <Stack spacing={2}>
            <CodeEditorPanel value={code} onChange={setCode} height="400px" />

            <Card>
              <CardContent sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography fontWeight={700} fontSize="0.86rem">
                    Result
                  </Typography>
                  {lastSub && (
                    <Chip
                      size="small"
                      label={`${lastSub.status.replace(/_/g, ' ')} (${lastSub.passedTestCases}/${lastSub.totalTestCases})`}
                      sx={{
                        textTransform: 'capitalize',
                        backgroundColor:
                          lastSub.status === 'accepted'
                            ? 'var(--pp-status-success-bg)'
                            : 'var(--pp-status-danger-bg)',
                        color:
                          lastSub.status === 'accepted'
                            ? 'var(--pp-status-success-text)'
                            : 'var(--pp-status-danger-text)',
                      }}
                    />
                  )}
                </Stack>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 1.5,
                    minHeight: 96,
                    borderRadius: '10px',
                    backgroundColor: 'var(--pp-code-bg)',
                    color: 'var(--pp-code-text)',
                    border: '1px solid var(--pp-code-border)',
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap',
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                    fontSize: '0.8rem',
                  }}
                >
                  {runOutput ?? 'Run against sample input or click Submit to grade.'}
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid2>
      </Grid2>
    </Stack>
  );
}
