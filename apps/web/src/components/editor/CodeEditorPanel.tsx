import { useEffect, useRef } from 'react';
import Editor, { type OnMount, type Monaco } from '@monaco-editor/react';
import { Box, Skeleton } from '@mui/material';
import { useThemeStore } from '../../app/store/themeStore';
import { getMonacoColors } from '../../styles/colors';

export function CodeEditorPanel({
  value,
  onChange,
  language = 'javascript',
  height = '460px',
}: {
  value: string;
  onChange: (next: string) => void;
  language?: string;
  height?: string;
}) {
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const colorPalette = useThemeStore((s) => s.colorPalette);
  const monacoRef = useRef<Monaco | null>(null);

  const applyTheme = (monaco: Monaco) => {
    const colors = getMonacoColors(colorPalette, resolvedMode);
    const themeName = `preppilot-${colorPalette}-${resolvedMode}`;
    monaco.editor.defineTheme(themeName, {
      base: resolvedMode === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': colors.editorBackground,
        'editorGutter.background': colors.gutterBackground,
        'editor.lineHighlightBackground': colors.lineHighlight,
        'editor.foreground': colors.foreground,
      },
    });
    monaco.editor.setTheme(themeName);
  };

  const handleMount: OnMount = (_editor, monaco) => {
    monacoRef.current = monaco;
    applyTheme(monaco);
  };

  useEffect(() => {
    if (monacoRef.current) {
      applyTheme(monacoRef.current);
    }
  }, [colorPalette, resolvedMode]);

  return (
    <Box
      sx={{
        borderRadius: '14px',
        overflow: 'hidden',
        border: '1px solid var(--pp-border-default)',
        backgroundColor: 'var(--pp-bg-surface)',
      }}
    >
      <Editor
        height={height}
        language={language}
        value={value}
        onMount={handleMount}
        onChange={(next) => onChange(next ?? '')}
        loading={<Skeleton variant="rectangular" height={height} />}
        options={{
          fontSize: 14,
          fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          tabSize: 2,
          wordWrap: 'on',
          automaticLayout: true,
          padding: { top: 14, bottom: 14 },
        }}
      />
    </Box>
  );
}
