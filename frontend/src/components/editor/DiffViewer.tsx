import { useEffect, useRef, useState, useCallback } from 'react';
import { theme } from '../../theme';

interface DiffViewerProps {
  original: string;
  modified: string;
  language: string;
  onAccept?: (code: string) => void;
  onClose: () => void;
}

export function DiffViewer({ original, modified, language, onAccept, onClose }: DiffViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const diffEditorRef = useRef<any>(null);
  const [monaco, setMonaco] = useState<any>(null);

  useEffect(() => {
    import('monaco-editor').then((m: any) => setMonaco(m));
  }, []);

  useEffect(() => {
    if (!monaco || !containerRef.current) return;

    const diffEditor = monaco.editor.createDiffEditor(containerRef.current, {
      theme: 'aicreator-dark',
      automaticLayout: true,
      readOnly: true,
      renderSideBySide: true,
      fontSize: 13,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 12 },
    });

    const originalModel = monaco.editor.createModel(original, language);
    const modifiedModel = monaco.editor.createModel(modified, language);
    diffEditor.setModel({ original: originalModel, modified: modifiedModel });
    diffEditorRef.current = diffEditor;

    return () => {
      originalModel.dispose();
      modifiedModel.dispose();
      diffEditor.dispose();
    };
  }, [monaco, original, modified, language]);

  const handleAccept = useCallback(() => {
    if (diffEditorRef.current && onAccept) {
      const modifiedModel = diffEditorRef.current.getModel()?.modified;
      if (modifiedModel) onAccept(modifiedModel.getValue());
    }
  }, [onAccept]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px',
        background: theme.bgCard, borderBottom: `1px solid ${theme.border}`, flexShrink: 0,
      }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: theme.textSecondary }}>CHANGES</span>
        <div style={{ flex: 1 }} />
        {onAccept && (
          <button onClick={handleAccept} style={{
            background: theme.accent, border: 'none', color: '#000', borderRadius: 4,
            fontSize: 11, fontWeight: 600, cursor: 'pointer', padding: '3px 10px',
          }}>
            Accept Changes
          </button>
        )}
        <button onClick={onClose} style={{
          background: 'none', border: `1px solid ${theme.border}`, color: theme.textSecondary,
          borderRadius: 4, fontSize: 11, cursor: 'pointer', padding: '3px 10px',
        }}>
          Close
        </button>
      </div>
      <div ref={containerRef} style={{ flex: 1, minHeight: 0 }} />
    </div>
  );
}
