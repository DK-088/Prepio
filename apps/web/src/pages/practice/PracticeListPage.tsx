import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import type { ProblemDifficulty, UserProblemStatus } from '@preppilot/shared-types';
import { Code2, Eye, Search } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useProblems } from '../../services/problemsApi';

const DIFF_STYLE: Record<ProblemDifficulty, { bg: string; text: string; label: string }> = {
  easy: { bg: 'var(--pp-status-success-bg)', text: 'var(--pp-status-success-text)', label: 'Easy' },
  medium: {
    bg: 'var(--pp-status-warning-bg)',
    text: 'var(--pp-status-warning-text)',
    label: 'Medium',
  },
  hard: { bg: 'var(--pp-status-danger-bg)', text: 'var(--pp-status-danger-text)', label: 'Hard' },
};

const STATUS_STYLE: Record<UserProblemStatus, { bg: string; text: string; label: string }> = {
  solved: {
    bg: 'var(--pp-status-success-bg)',
    text: 'var(--pp-status-success-text)',
    label: 'Solved',
  },
  attempted: {
    bg: 'var(--pp-status-warning-bg)',
    text: 'var(--pp-status-warning-text)',
    label: 'Attempted',
  },
  todo: { bg: 'var(--pp-bg-subtle)', text: 'var(--pp-text-secondary)', label: 'Todo' },
};

export function PracticeListPage() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading, isError, refetch } = useProblems({
    q: search.trim() || undefined,
    difficulty: difficulty || undefined,
    status: status || undefined,
    page: 1,
    limit: 50,
  });

  const problems = data?.items ?? [];

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Stack spacing={2.5}>
          {/* Table Header matching Reference Design */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h2" fontWeight={700}>
                DSA Practice Problems
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {data?.meta.total ?? 0} curated JavaScript problems
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
              <TextField
                size="small"
                select
                label="Difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                sx={{ minWidth: 130 }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="easy">Easy</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="hard">Hard</MenuItem>
              </TextField>

              <TextField
                size="small"
                select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                sx={{ minWidth: 130 }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="todo">Todo</MenuItem>
                <MenuItem value="attempted">Attempted</MenuItem>
                <MenuItem value="solved">Solved</MenuItem>
              </TextField>

              <TextField
                size="small"
                placeholder="Search problems…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={15} />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: '9999px' },
                  },
                }}
                sx={{ minWidth: 220 }}
              />
            </Stack>
          </Stack>

          {isLoading ? (
            <Stack spacing={1}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} height={48} />
              ))}
            </Stack>
          ) : isError ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="error" gutterBottom>
                Unable to load coding problems.
              </Typography>
              <Button variant="outlined" onClick={() => void refetch()}>
                Retry
              </Button>
            </Box>
          ) : problems.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h2" gutterBottom>
                No matching problems
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try clearing your filters or search query.
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Problem</TableCell>
                    <TableCell>Difficulty</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {problems.map((p) => {
                    const diff = DIFF_STYLE[p.difficulty];
                    const st = STATUS_STYLE[p.userStatus];
                    return (
                      <TableRow
                        key={p.id}
                        hover
                        sx={{ '&:last-child td': { borderBottom: 'none' } }}
                      >
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                              sx={{
                                width: 32,
                                height: 32,
                                borderRadius: '8px',
                                backgroundColor: 'var(--pp-bg-icon-tint)',
                                color: 'var(--pp-icon-kpi)',
                                display: 'grid',
                                placeItems: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <Code2 size={16} />
                            </Box>
                            <Typography fontWeight={600} fontSize="0.88rem">
                              {p.title}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={diff.label}
                            sx={{ backgroundColor: diff.bg, color: diff.text }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={st.label}
                            sx={{ backgroundColor: st.bg, color: st.text }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            component={RouterLink}
                            to={`/practice/${p.slug}`}
                            size="small"
                            variant="outlined"
                            startIcon={<Eye size={14} />}
                            sx={{ borderRadius: '9999px', px: 1.5 }}
                          >
                            Solve
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
