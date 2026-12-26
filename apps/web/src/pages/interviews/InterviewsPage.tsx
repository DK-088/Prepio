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
  IconButton,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import type {
  InterviewQuestionAnswerDTO,
  MockInterviewType,
  QuizAttemptDTO,
  QuizResultDTO,
} from '@preppilot/shared-types';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { snackbar } from '../../app/store/snackbarStore';
import { ApiClientError } from '../../services/apiClient';
import {
  interviewsApi,
  useCreateMockInterview,
  useDeleteMockInterview,
  useInterviewQuestions,
  useMockInterviews,
} from '../../services/interviewsApi';

export function InterviewsPage() {
  const [tab, setTab] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, InterviewQuestionAnswerDTO>>({});

  // Quiz state
  const [activeQuiz, setActiveQuiz] = useState<QuizAttemptDTO | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<QuizResultDTO | null>(null);

  // Mock modal
  const [mockOpen, setMockOpen] = useState(false);
  const [mockTitle, setMockTitle] = useState('');
  const [mockType, setMockType] = useState<MockInterviewType>('dsa');
  const [mockDuration, setMockDuration] = useState('45');

  const questionsQuery = useInterviewQuestions({});
  const mocksQuery = useMockInterviews();
  const createMock = useCreateMockInterview();
  const deleteMock = useDeleteMockInterview();

  const handleReveal = async (id: string) => {
    try {
      const ans = await interviewsApi.revealAnswer(id);
      setRevealed((prev) => ({ ...prev, [id]: ans }));
    } catch (err) {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to reveal answer');
    }
  };

  const handleStartQuiz = async () => {
    try {
      const attempt = await interviewsApi.startQuiz({
        title: 'DSA Quick Quiz',
        count: 5,
        timeLimitMinutes: 10,
      });
      setActiveQuiz(attempt);
      setAnswers({});
      setQuizResult(null);
      snackbar.info('Quiz started — good luck!');
    } catch (err) {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to start quiz');
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    try {
      const responses = activeQuiz.questions.map((q) => ({
        questionId: q.id,
        selectedOption: answers[q.id],
      }));
      const result = await interviewsApi.submitQuiz(activeQuiz.id, responses);
      setQuizResult(result);
      setActiveQuiz(null);
      snackbar.success(`Quiz graded: ${result.score}/${result.maxScore}`);
    } catch (err) {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to submit quiz');
    }
  };

  const handleLogMock = () => {
    if (!mockTitle.trim()) {
      snackbar.validation('Mock interview title is required');
      return;
    }
    createMock.mutate(
      {
        title: mockTitle.trim(),
        interviewType: mockType,
        durationMinutes: Number(mockDuration) || 45,
      },
      {
        onSuccess: () => {
          setMockTitle('');
          setMockOpen(false);
        },
      },
    );
  };

  const questions = questionsQuery.data ?? [];
  const mocks = mocksQuery.data ?? [];

  return (
    <Card>
      <Tabs
        value={tab}
        onChange={(_e, val: number) => setTab(val)}
        sx={{ px: 2, borderBottom: '1px solid var(--pp-border-default)' }}
      >
        <Tab label="Question Bank" />
        <Tab label="MCQ Quizzes" />
        <Tab label="Mock Interviews" />
      </Tabs>

      <CardContent sx={{ p: 3 }}>
        {/* Tab 0: Question Bank */}
        {tab === 0 && (
          <Stack spacing={2}>
            {questions.map((q) => {
              const ans = revealed[q.id];
              return (
                <Box
                  key={q.id}
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    border: '1px solid var(--pp-border-default)',
                    backgroundColor: 'var(--pp-bg-subtle)',
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Chip
                      size="small"
                      label={q.questionType.toUpperCase()}
                      sx={{ backgroundColor: 'var(--pp-bg-icon-tint)', color: 'var(--pp-icon-kpi)' }}
                    />
                    <Chip
                      size="small"
                      label={q.difficulty}
                      sx={{
                        textTransform: 'capitalize',
                        backgroundColor: 'var(--pp-status-info-bg)',
                        color: 'var(--pp-status-info-text)',
                      }}
                    />
                  </Stack>

                  <Typography fontWeight={600} sx={{ mb: 1 }}>
                    {q.question}
                  </Typography>

                  {ans ? (
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: '10px',
                        backgroundColor: 'var(--pp-status-success-bg)',
                        color: 'var(--pp-status-success-text)',
                      }}
                    >
                      {ans.correctOption && (
                        <Typography fontWeight={700} fontSize="0.86rem">
                          Correct Answer: {ans.correctOption}
                        </Typography>
                      )}
                      {ans.answer && <Typography fontSize="0.88rem">{ans.answer}</Typography>}
                      {ans.explanation && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                          {ans.explanation}
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Eye size={14} />}
                      onClick={() => void handleReveal(q.id)}
                    >
                      Reveal Answer
                    </Button>
                  )}
                </Box>
              );
            })}
          </Stack>
        )}

        {/* Tab 1: MCQ Quizzes */}
        {tab === 1 && (
          <Stack spacing={2.5}>
            {!activeQuiz && !quizResult && (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h2" gutterBottom>
                  Start a Timed DSA Quiz
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Answer keys remain protected on the server until you submit.
                </Typography>
                <Button variant="contained" onClick={() => void handleStartQuiz()}>
                  Start 5-Question Quiz
                </Button>
              </Box>
            )}

            {activeQuiz && (
              <Stack spacing={2.5}>
                <Typography variant="h2" fontWeight={700}>
                  {activeQuiz.title} ({activeQuiz.questions.length} questions)
                </Typography>
                {activeQuiz.questions.map((q, idx) => (
                  <Box
                    key={q.id}
                    sx={{
                      p: 2,
                      borderRadius: '14px',
                      border: '1px solid var(--pp-border-default)',
                    }}
                  >
                    <Typography fontWeight={600} sx={{ mb: 1.5 }}>
                      {idx + 1}. {q.question}
                    </Typography>
                    <Stack spacing={1}>
                      {q.options.map((opt) => {
                        const selected = answers[q.id] === opt.label;
                        return (
                          <Button
                            key={opt.label}
                            variant={selected ? 'contained' : 'outlined'}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                            }
                            sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                          >
                            <strong>{opt.label}.</strong>&nbsp;{opt.text}
                          </Button>
                        );
                      })}
                    </Stack>
                  </Box>
                ))}
                <Button variant="contained" size="large" onClick={() => void handleSubmitQuiz()}>
                  Submit & Grade Quiz
                </Button>
              </Stack>
            )}

            {quizResult && (
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h2" fontWeight={700}>
                    Score: {quizResult.score} / {quizResult.maxScore}
                  </Typography>
                  <Button variant="outlined" onClick={() => void handleStartQuiz()}>
                    Take Another Quiz
                  </Button>
                </Stack>
                {quizResult.breakdown.map((b, idx) => (
                  <Box
                    key={b.questionId}
                    sx={{
                      p: 2,
                      borderRadius: '12px',
                      backgroundColor: b.isCorrect
                        ? 'var(--pp-status-success-bg)'
                        : 'var(--pp-status-danger-bg)',
                      color: b.isCorrect
                        ? 'var(--pp-status-success-text)'
                        : 'var(--pp-status-danger-text)',
                    }}
                  >
                    <Typography fontWeight={600}>
                      {idx + 1}. {b.question}
                    </Typography>
                    <Typography variant="body2">
                      Your answer: {b.selectedOption ?? 'Skipped'} · Correct: {b.correctOption}
                    </Typography>
                    {b.explanation && (
                      <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                        {b.explanation}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </Stack>
        )}

        {/* Tab 2: Mock Interviews */}
        {tab === 2 && (
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="flex-end">
              <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setMockOpen(true)}>
                Log Mock Interview
              </Button>
            </Stack>

            {mocks.length === 0 ? (
              <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ p: 3 }}>
                No mock interviews logged yet.
              </Typography>
            ) : (
              mocks.map((m) => (
                <Stack
                  key={m.id}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    border: '1px solid var(--pp-border-default)',
                    backgroundColor: 'var(--pp-bg-subtle)',
                  }}
                >
                  <Box>
                    <Typography fontWeight={700}>{m.title}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                      {m.interviewType.replace('_', ' ')} · {m.durationMinutes ?? 45}m · {m.status}
                    </Typography>
                  </Box>
                  <IconButton aria-label={`Delete ${m.title}`} onClick={() => deleteMock.mutate(m.id)}>
                    <Trash2 size={16} />
                  </IconButton>
                </Stack>
              ))
            )}
          </Stack>
        )}
      </CardContent>

      <Dialog open={mockOpen} onClose={() => setMockOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Log Mock Interview</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              autoFocus
              label="Title"
              value={mockTitle}
              onChange={(e) => setMockTitle(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Interview Type"
              value={mockType}
              onChange={(e) => setMockType(e.target.value as MockInterviewType)}
              fullWidth
            >
              <MenuItem value="dsa">DSA</MenuItem>
              <MenuItem value="system_design">System Design</MenuItem>
              <MenuItem value="frontend">Frontend</MenuItem>
              <MenuItem value="backend">Backend</MenuItem>
              <MenuItem value="behavioral">Behavioral</MenuItem>
            </TextField>
            <TextField
              label="Duration (minutes)"
              type="number"
              value={mockDuration}
              onChange={(e) => setMockDuration(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMockOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleLogMock} disabled={createMock.isPending}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
