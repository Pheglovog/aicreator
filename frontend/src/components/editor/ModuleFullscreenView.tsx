import { useCallback, useRef, useEffect, useState } from 'react';
import { useEditorStore, type ModuleData } from '../../stores/editor-store';
import { useInspectorStore } from '../../stores/inspector-store';
import { SchemaTab } from '../module-inspector/tabs/SchemaTab';
import { TestsTab } from '../module-inspector/tabs/TestsTab';
import { IOTab } from '../module-inspector/tabs/IOTab';
import { MetricsTab } from '../module-inspector/tabs/MetricsTab';
import { ContextTab } from '../module-inspector/tabs/ContextTab';
import { api } from '../../api/client';
import { theme } from '../../theme';

const TABS = [
  { key: 'schema' as const, label: 'Schema' },
  { key: 'tests' as const, label: 'Tests' },
  { key: 'io' as const, label: 'IO' },
  { key: 'metrics' as const, label: 'Metrics' },
  { key: 'context' as const, label: 'Context' },
];

const LANG_MAP: Record<string, string> = {
  go: 'go',
  typescript: 'typescript',
  python: 'python',
};

export function ModuleFullscreenView() {
  const moduleId = useEditorStore(s => s.focusedModuleId);
  const nodes = useEditorStore(s => s.nodes);
  const exitView = useEditorStore(s => s.exitView);
  const activeTab = useInspectorStore(s => s.activeTab);
  const setTab = useInspectorStore(s => s.setTab);

  const node = nodes.find(n => n.id === moduleId);
  const moduleData = node?.data as ModuleData | undefined;

  const [code, setCode] = useState('');
  const [filePath, setFilePath] = useState<string | null>(null);
  const [filePathError, setFilePathError] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lazy-load Monaco
  const [MonacoEditor, setMonacoEditor] = useState<any>(null);
  useEffect(() => {
    import('@monaco-editor/react').then(mod => {
      setMonacoEditor(() => mod.default);
    });
  }, []);

  // Load code
  useEffect(() => {
    if (moduleData) {
      setCode(moduleData.implementationCode || '');
    }
  }, [moduleData]);

  // Load file path for VS Code integration
  useEffect(() => {
    if (!moduleId) return;
    api.getModuleFilePath(moduleId).then((res: any) => {
      if (res?.filePath) {
        setFilePath(res.filePath);
        setFilePathError(false);
      } else {
        setFilePath(null);
        setFilePathError(true);
      }
    }).catch(() => {
      setFilePath(null);
      setFilePathError(true);
    });
  }, [moduleId]);

  // Auto-save with debounce
  const handleCodeChange = useCallback((value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (moduleId) {
        api.updateModule(moduleId, { implementationCode: newCode });
      }
    }, 1000);
  }, [moduleId]);

  const handleOpenVSCode = useCallback(() => {
    if (filePath) {
      window.open(`vscode://file/${filePath}`, '_self');
    }
  }, [filePath]);

  if (!moduleData) return null;

  const layer = (moduleData as any).layer || 'domain';
  const layerConfig = (theme.layer as any)[layer];
  const accentColor = layerConfig?.accent || theme.accent;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        height: 40,
        background: theme.bgCard,
        borderBottom: `2px solid ${accentColor}44`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        gap: 10,
        flexShrink: 0,
      }}>
        <button onClick={exitView} style={btnStyle}>
          ← Back
        </button>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: accentColor,
        }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: theme.textPrimary }}>
          {moduleData.name}
        </span>
        <span style={{ fontSize: 11, color: theme.textMuted }}>
          ({layer} · {moduleData.language})
        </span>
        <div style={{ flex: 1 }} />
        <button
          onClick={handleOpenVSCode}
          disabled={!filePath}
          style={{
            ...btnStyle,
            opacity: filePathError ? 0.4 : 1,
            cursor: filePath ? 'pointer' : 'not-allowed',
          }}
          title={filePathError ? 'Code not saved to disk yet' : `Open in VS Code: ${filePath}`}
        >
          Open in VS Code
        </button>
      </div>

      {/* Split: Code editor | Inspector */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Left: Monaco Editor */}
        <div style={{
          flex: 1,
          borderRight: `1px solid ${theme.border}`,
          position: 'relative',
          minWidth: 0,
        }}>
          {MonacoEditor ? (
            <MonacoEditor
              height="100%"
              language={LANG_MAP[moduleData.language] || 'go'}
              value={code}
              onChange={handleCodeChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 },
              }}
            />
          ) : (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: '100%', color: theme.textMuted, fontSize: 13,
            }}>
              Loading editor...
            </div>
          )}
        </div>

        {/* Right: Inspector tabs */}
        <div style={{
          width: 380,
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          background: theme.bgPanel,
        }}>
          {/* Tab bar */}
          <div style={{
            display: 'flex',
            borderBottom: `1px solid ${theme.border}`,
            flexShrink: 0,
          }}>
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setTab(tab.key)}
                style={{
                  flex: 1,
                  padding: '8px 2px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: activeTab === tab.key ? `2px solid ${theme.accent}` : '2px solid transparent',
                  color: activeTab === tab.key ? theme.accent : theme.textSecondary,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
            {activeTab === 'schema' && <SchemaTab moduleData={moduleData} />}
            {activeTab === 'tests' && <TestsTab moduleData={moduleData} />}
            {activeTab === 'io' && <IOTab moduleData={moduleData} />}
            {activeTab === 'metrics' && <MetricsTab moduleData={moduleData} />}
            {activeTab === 'context' && <ContextTab moduleData={moduleData} />}
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: 'none',
  border: `1px solid ${theme.border}`,
  color: theme.textSecondary,
  borderRadius: 4,
  fontSize: 12,
  cursor: 'pointer',
  padding: '3px 10px',
  lineHeight: '20px',
};
