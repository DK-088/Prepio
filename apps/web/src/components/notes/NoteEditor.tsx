import { useEffect } from 'react';
import { Box, Divider, IconButton, Stack, Tooltip } from '@mui/material';
import Link from '@tiptap/extension-link';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { TipTapDoc } from '@preppilot/shared-types';
import {
  Bold,
  Code,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
} from 'lucide-react';
import { snackbar } from '../../app/store/snackbarStore';

export function NoteEditor({
  initialContent,
  onChange,
}: {
  initialContent: TipTapDoc;
  onChange: (doc: TipTapDoc) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        autolink: true,
        validate: (href) => /^https?:\/\/|^mailto:/i.test(href),
      }),
    ],
    content: initialContent,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON() as TipTapDoc);
    },
  });

  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  if (!editor) return null;

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Enter URL (http://, https://, or mailto:)', previousUrl ?? 'https://');
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    if (!/^https?:\/\/|^mailto:/i.test(url.trim())) {
      snackbar.validation('Only http://, https://, and mailto: links are allowed.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  };

  const btnSx = (active: boolean) => ({
    width: 32,
    height: 32,
    borderRadius: '8px',
    color: active ? 'var(--pp-accent-emerald)' : 'var(--pp-text-secondary)',
    backgroundColor: active ? 'var(--pp-bg-icon-tint)' : 'transparent',
  });

  return (
    <Box
      sx={{
        borderRadius: '14px',
        border: '1px solid var(--pp-border-default)',
        backgroundColor: 'var(--pp-bg-surface)',
        overflow: 'hidden',
      }}
    >
      {/* Quiet Toolbar */}
      <Stack
        direction="row"
        spacing={0.5}
        alignItems="center"
        flexWrap="wrap"
        sx={{
          px: 1.5,
          py: 1,
          borderBottom: '1px solid var(--pp-border-default)',
          backgroundColor: 'var(--pp-bg-subtle)',
        }}
      >
        <Tooltip title="Heading">
          <IconButton
            size="small"
            aria-label="Toggle heading"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            sx={btnSx(editor.isActive('heading', { level: 2 }))}
          >
            <Heading2 size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Bold">
          <IconButton
            size="small"
            aria-label="Toggle bold"
            onClick={() => editor.chain().focus().toggleBold().run()}
            sx={btnSx(editor.isActive('bold'))}
          >
            <Bold size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Italic">
          <IconButton
            size="small"
            aria-label="Toggle italic"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            sx={btnSx(editor.isActive('italic'))}
          >
            <Italic size={16} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Bullet list">
          <IconButton
            size="small"
            aria-label="Toggle bullet list"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            sx={btnSx(editor.isActive('bulletList'))}
          >
            <List size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Numbered list">
          <IconButton
            size="small"
            aria-label="Toggle numbered list"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            sx={btnSx(editor.isActive('orderedList'))}
          >
            <ListOrdered size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Quote">
          <IconButton
            size="small"
            aria-label="Toggle quote"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            sx={btnSx(editor.isActive('blockquote'))}
          >
            <Quote size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Code block">
          <IconButton
            size="small"
            aria-label="Toggle code block"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            sx={btnSx(editor.isActive('codeBlock'))}
          >
            <Code size={16} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Add link">
          <IconButton
            size="small"
            aria-label="Add or edit link"
            onClick={handleSetLink}
            sx={btnSx(editor.isActive('link'))}
          >
            <Link2 size={16} />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* Prose Editor Surface */}
      <Box
        sx={{
          p: 2.5,
          minHeight: 340,
          '& .ProseMirror': {
            outline: 'none',
            minHeight: 300,
            color: 'var(--pp-text-primary)',
            fontSize: '0.96rem',
            lineHeight: 1.7,
            '& h2': { fontSize: '1.25rem', fontWeight: 700, mt: 2, mb: 1 },
            '& p': { my: 0.75 },
            '& a': { color: 'var(--pp-accent-emerald)', textDecoration: 'underline' },
            '& blockquote': {
              borderLeft: '3px solid var(--pp-border-strong)',
              pl: 2,
              ml: 0,
              color: 'var(--pp-text-secondary)',
            },
            '& code': {
              backgroundColor: 'var(--pp-inline-code-bg)',
              color: 'var(--pp-inline-code-text)',
              px: 0.6,
              py: 0.2,
              borderRadius: '6px',
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              fontSize: '0.85em',
            },
            '& pre': {
              backgroundColor: 'var(--pp-code-bg)',
              color: 'var(--pp-code-text)',
              border: '1px solid var(--pp-code-border)',
              p: 2,
              borderRadius: '12px',
              overflowX: 'auto',
              '& code': {
                backgroundColor: 'transparent',
                color: 'inherit',
                p: 0,
              },
            },
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>
    </Box>
  );
}
