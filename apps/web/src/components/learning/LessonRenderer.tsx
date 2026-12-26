import {
  Box,
  Link as MuiLink,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { LessonContentBlock } from '@preppilot/shared-types';
import { AlertTriangle, ExternalLink, Info, Lightbulb } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

export function LessonRenderer({ blocks }: { blocks: LessonContentBlock[] }) {
  return (
    <Stack spacing={2.5}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            const sizes: Record<2 | 3 | 4, string> = {
              2: '1.2rem',
              3: '1.05rem',
              4: '0.95rem',
            };
            return (
              <Typography
                key={index}
                component={`h${block.data.level}`}
                sx={{
                  fontSize: sizes[block.data.level],
                  fontWeight: 700,
                  pt: block.data.level === 2 ? 1.5 : 0.5,
                  color: 'var(--pp-text-primary)',
                }}
              >
                {block.data.text}
              </Typography>
            );
          }

          case 'paragraph':
            return (
              <Typography
                key={index}
                sx={{
                  fontSize: '0.96rem',
                  lineHeight: 1.75,
                  color: 'var(--pp-text-primary)',
                }}
              >
                {block.data.text}
              </Typography>
            );

          case 'bullet_list':
            return (
              <Box key={index} component="ul" sx={{ m: 0, pl: 3 }}>
                {block.data.items.map((item, i) => (
                  <Typography
                    key={i}
                    component="li"
                    sx={{ fontSize: '0.94rem', lineHeight: 1.7, mb: 0.5 }}
                  >
                    {item}
                  </Typography>
                ))}
              </Box>
            );

          case 'numbered_list':
            return (
              <Box key={index} component="ol" sx={{ m: 0, pl: 3 }}>
                {block.data.items.map((item, i) => (
                  <Typography
                    key={i}
                    component="li"
                    sx={{ fontSize: '0.94rem', lineHeight: 1.7, mb: 0.5 }}
                  >
                    {item}
                  </Typography>
                ))}
              </Box>
            );

          case 'code':
            return (
              <CodeBlock
                key={index}
                code={block.data.code}
                language={block.data.language}
                title={block.data.title}
              />
            );

          case 'diagram':
            return (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: '14px',
                  border: '1px solid var(--pp-border-default)',
                  backgroundColor: 'var(--pp-bg-subtle)',
                }}
              >
                {block.data.title && (
                  <Typography
                    sx={{
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--pp-text-secondary)',
                      mb: 1,
                    }}
                  >
                    {block.data.title}
                  </Typography>
                )}
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    overflowX: 'auto',
                    fontSize: '0.82rem',
                    lineHeight: 1.55,
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                    color: 'var(--pp-text-primary)',
                  }}
                >
                  {block.data.content}
                </Box>
                {block.data.caption && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    {block.data.caption}
                  </Typography>
                )}
              </Box>
            );

          case 'table':
            return (
              <TableContainer
                key={index}
                component={Paper}
                variant="outlined"
                sx={{ borderRadius: '12px', borderColor: 'var(--pp-border-default)' }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {block.data.headers.map((header, i) => (
                        <TableCell key={i}>{header}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {block.data.rows.map((row, rIdx) => (
                      <TableRow key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <TableCell key={cIdx}>{cell}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            );

          case 'example':
            return (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: '14px',
                  border: '1px solid var(--pp-border-default)',
                  backgroundColor: 'var(--pp-bg-subtle)',
                }}
              >
                <Typography fontWeight={700} fontSize="0.9rem" sx={{ mb: 1 }}>
                  {block.data.title}
                </Typography>
                <Stack spacing={0.5} sx={{ fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontSize: '0.82rem' }}>
                  <Box>
                    <strong>Input:</strong> {block.data.input}
                  </Box>
                  <Box>
                    <strong>Output:</strong> {block.data.output}
                  </Box>
                </Stack>
                {block.data.explanation && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {block.data.explanation}
                  </Typography>
                )}
              </Box>
            );

          case 'complexity':
            return (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: '14px',
                  backgroundColor: 'var(--pp-status-info-bg)',
                  color: 'var(--pp-status-info-text)',
                  border: '1px solid var(--pp-status-info-border)',
                }}
              >
                <Stack spacing={0.75}>
                  <Typography fontSize="0.88rem">
                    <strong>Time Complexity:</strong> {block.data.time}
                  </Typography>
                  <Typography fontSize="0.88rem">
                    <strong>Space Complexity:</strong> {block.data.space}
                  </Typography>
                  {block.data.note && (
                    <Typography fontSize="0.84rem" sx={{ opacity: 0.9 }}>
                      {block.data.note}
                    </Typography>
                  )}
                </Stack>
              </Box>
            );

          case 'callout': {
            const map = {
              info: {
                bg: 'var(--pp-status-info-bg)',
                text: 'var(--pp-status-info-text)',
                border: 'var(--pp-status-info-border)',
                Icon: Info,
              },
              tip: {
                bg: 'var(--pp-status-success-bg)',
                text: 'var(--pp-status-success-text)',
                border: 'var(--pp-status-success-border)',
                Icon: Lightbulb,
              },
              warning: {
                bg: 'var(--pp-status-warning-bg)',
                text: 'var(--pp-status-warning-text)',
                border: 'var(--pp-status-warning-border)',
                Icon: AlertTriangle,
              },
            }[block.data.variant];
            const Icon = map.Icon;
            return (
              <Stack
                key={index}
                direction="row"
                spacing={1.5}
                sx={{
                  p: 2,
                  borderRadius: '14px',
                  backgroundColor: map.bg,
                  color: map.text,
                  border: `1px solid ${map.border}`,
                }}
              >
                <Box sx={{ mt: 0.25, flexShrink: 0 }}>
                  <Icon size={18} />
                </Box>
                <Box>
                  {block.data.title && (
                    <Typography fontWeight={700} fontSize="0.88rem" sx={{ mb: 0.25 }}>
                      {block.data.title}
                    </Typography>
                  )}
                  <Typography fontSize="0.88rem" lineHeight={1.6}>
                    {block.data.text}
                  </Typography>
                </Box>
              </Stack>
            );
          }

          case 'image':
            return (
              <Box key={index} component="figure" sx={{ m: 0 }}>
                <Box
                  component="img"
                  src={block.data.url}
                  alt={block.data.alt}
                  sx={{ maxWidth: '100%', borderRadius: '12px', border: '1px solid var(--pp-border-default)' }}
                />
                {block.data.caption && (
                  <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                    {block.data.caption}
                  </Typography>
                )}
              </Box>
            );

          case 'external_resource':
            return (
              <MuiLink
                key={index}
                href={block.data.url}
                target="_blank"
                rel="noopener noreferrer"
                underline="none"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 2,
                  borderRadius: '12px',
                  border: '1px solid var(--pp-border-default)',
                  backgroundColor: 'var(--pp-bg-subtle)',
                  color: 'var(--pp-text-primary)',
                }}
              >
                <Box>
                  <Typography fontWeight={600} fontSize="0.9rem">
                    {block.data.title}
                  </Typography>
                  {block.data.description && (
                    <Typography variant="caption" color="text.secondary">
                      {block.data.description}
                    </Typography>
                  )}
                </Box>
                <ExternalLink size={16} />
              </MuiLink>
            );

          default:
            return null;
        }
      })}
    </Stack>
  );
}
