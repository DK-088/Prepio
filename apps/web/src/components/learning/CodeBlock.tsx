import { useState } from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Check, Copy } from 'lucide-react';
import { snackbar } from '../../app/store/snackbarStore';

export function CodeBlock({
  code,
  language,
  title,
}: {
  code: string;
  language: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      snackbar.success('Code copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      snackbar.error('Unable to copy code');
    }
  };

  return (
    <Box
      sx={{
        borderRadius: '14px',
        overflow: 'hidden',
        border: '1px solid var(--pp-code-border)',
        backgroundColor: 'var(--pp-code-bg)',
        color: 'var(--pp-code-text)',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 2,
          py: 1,
          borderBottom: '1px solid var(--pp-code-border)',
        }}
      >
        <Typography
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            color: 'var(--pp-sidebar-text-muted)',
          }}
        >
          {title ? `${title} · ${language}` : language}
        </Typography>
        <Tooltip title={copied ? 'Copied' : 'Copy code'}>
          <IconButton
            size="small"
            aria-label="Copy code snippet"
            onClick={() => void handleCopy()}
            sx={{ color: 'var(--pp-code-text)' }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </IconButton>
        </Tooltip>
      </Stack>
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          overflowX: 'auto',
          fontSize: '0.82rem',
          lineHeight: 1.65,
          fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
        }}
      >
        <code>{code}</code>
      </Box>
    </Box>
  );
}
