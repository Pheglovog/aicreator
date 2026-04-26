import { useEffect, useRef } from 'react';
import { useDebugStore } from '../../stores/debug-store';

/**
 * useBreakpointDecorations adds gutter breakpoint markers and current-line
 * highlighting to a Monaco editor instance.
 *
 * Usage: call the hook and spread the returned decorations onto the editor's
 * `onMount` callback, or call it directly when you have an editor ref.
 */
export function useBreakpointDecorations(
  editor: any, // monaco.editor.IStandaloneCodeEditor
  moduleId: string,
) {
  const breakpoints = useDebugStore(s => s.breakpoints[moduleId] || []);
  const currentLine = useDebugStore(s => s.currentLine);
  const toggleBreakpoint = useDebugStore(s => s.toggleBreakpoint);
  const decorationsRef = useRef<string[]>([]);

  // Update decorations when breakpoints or current line changes
  useEffect(() => {
    if (!editor) return;

    const newDecorations: any[] = [];

    // Breakpoint markers in gutter
    for (const bp of breakpoints) {
      newDecorations.push({
        range: new (editor as any).getModel().constructor.name === 'TextModel'
          ? { startLineNumber: bp.line, startColumn: 1, endLineNumber: bp.line, endColumn: 1 }
          : { startLineNumber: bp.line, startColumn: 1, endLineNumber: bp.line, endColumn: 1 },
        options: {
          isWholeLine: true,
          glyphMarginClassName: bp.enabled ? 'debug-breakpoint-enabled' : 'debug-breakpoint-disabled',
          glyphMarginHoverMessage: { value: bp.condition ? `Condition: ${bp.condition}` : 'Breakpoint' },
          stickiness: 1, // Never grows
        },
      });
    }

    // Current execution line highlight
    if (currentLine != null) {
      newDecorations.push({
        range: { startLineNumber: currentLine, startColumn: 1, endLineNumber: currentLine, endColumn: 1 },
        options: {
          isWholeLine: true,
          className: 'debug-current-line',
          glyphMarginClassName: 'debug-current-line-glyph',
          stickiness: 1,
        },
      });
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [editor, breakpoints, currentLine, moduleId]);

  // Gutter click handler for toggling breakpoints
  useEffect(() => {
    if (!editor) return;

    const disposable = editor.onMouseDown((e: any) => {
      if (
        e.target?.type === 2 || // GUTTER_GLYPH_MARGIN
        e.target?.type === 3    // GUTTER_LINE_NUMBERS
      ) {
        const line = e.target.position?.lineNumber;
        if (line) {
          toggleBreakpoint(moduleId, line);
        }
      }
    });

    return () => disposable.dispose();
  }, [editor, moduleId, toggleBreakpoint]);
}
