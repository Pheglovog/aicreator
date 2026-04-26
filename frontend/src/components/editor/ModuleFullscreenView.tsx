import { useCallback, useRef, useEffect, useState, useMemo } from 'react';
import { aicreatorDarkTheme } from './monaco/theme';
import { useEditorStore, type ModuleData } from '../../stores/editor-store';
import { useInspectorStore } from '../../stores/inspector-store';
import { SchemaTab } from '../module-inspector/tabs/SchemaTab';
import { TestsTab } from '../module-inspector/tabs/TestsTab';
import { IOTab } from '../module-inspector/tabs/IOTab';
import { MetricsTab } from '../module-inspector/tabs/MetricsTab';
import { ContextTab } from '../module-inspector/tabs/ContextTab';
import { EditorTabBar } from './EditorTabBar';
import { DiffViewer } from './DiffViewer';
import { LSPProvider } from './lsp/LSPProvider';
import { useLSPDiagnostics } from '../../stores/lsp-diagnostics-store';
import { api } from '../../api/client';
import { theme } from '../../theme';
import { DebugPanel } from '../debug/DebugPanel';

const INSPECTOR_TABS = [
  { key: 'schema' as const, label: 'Schema' },
  { key: 'tests' as const, label: 'Tests' },
  { key: 'io' as const, label: 'IO' },
  { key: 'metrics' as const, label: 'Metrics' },
  { key: 'context' as const, label: 'Context' },
  { key: 'debug' as const, label: 'Debug' },
];

const LANG_MAP: Record<string, string> = {
  go: 'go',
  typescript: 'typescript',
  python: 'python',
};

export function ModuleFullscreenView() {
  // Editor store
  const moduleId = useEditorStore(s => s.focusedModuleId);
  const nodes = useEditorStore(s => s.nodes);
  const exitView = useEditorStore(s => s.exitView);
  const storeOpenTab = useEditorStore(s => s.openTab);
  const storeCloseTab = useEditorStore(s => s.closeTab);
  const setActiveTab = useEditorStore(s => s.setActiveTab);
  const activeEditorTab = useEditorStore(s => s.activeTab);
  const openTabs = useEditorStore(s => s.openTabs);
  const dirtyTabs = useEditorStore(s => s.dirtyTabs);
  const markTabDirty = useEditorStore(s => s.markTabDirty);
  // LSP diagnostics store
  const setLSPDiagnostics = useLSPDiagnostics(s => s.setDiagnostics);

  // Inspector store
  const inspectorTab = useInspectorStore(s => s.activeTab);
  const setInspectorTab = useInspectorStore(s => s.setTab);

  // Code state keyed by moduleId
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [filePath, setFilePath] = useState<string | null>(null);
  const [filePathError, setFilePathError] = useState(false);
  const debounceRefs = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Diff viewer state
  const [showDiff, setShowDiff] = useState(false);
  const [diffOriginal, setDiffOriginal] = useState('');
  const [diffModified, setDiffModified] = useState('');

  // Monaco
  const [MonacoEditor, setMonacoEditor] = useState<React.ComponentType<any> | null>(null);

  // Current module
  const currentModuleId = activeEditorTab || moduleId;
  const currentNode = nodes.find(n => n.id === currentModuleId);
  const moduleData = currentNode?.data as ModuleData | undefined;

  // Lazy-load Monaco and register theme
  useEffect(() => {
    import('@monaco-editor/react').then(mod => {
      setMonacoEditor(() => mod.default);
    });
    import('monaco-editor').then((monaco) => {
      monaco.editor.defineTheme('aicreator-dark', aicreatorDarkTheme);
      monaco.editor.setTheme('aicreator-dark');
    });
  }, []);

  // Load code for all open tabs — only initialize entries that don't exist
  useEffect(() => {
    setCodeMap(prev => {
      const merged = { ...prev };
      for (const tabId of openTabs) {
        if (merged[tabId] === undefined) {
          const node = nodes.find(n => n.id === tabId);
          if (node) {
            const data = node.data as ModuleData;
            merged[tabId] = data.implementationCode || '';
          }
        }
      }
      // Remove entries for closed tabs
      for (const k of Object.keys(merged)) {
        if (!openTabs.includes(k)) delete merged[k];
      }
      return merged;
    });
  }, [nodes, openTabs]);

  // Auto-open focused module as tab
  useEffect(() => {
    if (moduleId && !openTabs.includes(moduleId)) {
      storeOpenTab(moduleId);
    }
  }, [moduleId, openTabs, storeOpenTab]);

  // Cleanup debounce timers on unmount
  useEffect(() => {
    return () => {
      for (const id of Object.keys(debounceRefs.current)) {
        clearTimeout(debounceRefs.current[id]);
      }
    };
  }, []);

  // Load file path
  useEffect(() => {
    if (!currentModuleId) return;
    api.getModuleFilePath(currentModuleId).then((res: any) => {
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
  }, [currentModuleId]);

  // Auto-save with debounce per tab
  const handleCodeChange = useCallback((value: string | undefined) => {
    if (!currentModuleId) return;
    const newCode = value || '';
    setCodeMap(prev => ({ ...prev, [currentModuleId]: newCode }));
    markTabDirty(currentModuleId, true);
    if (debounceRefs.current[currentModuleId]) {
      clearTimeout(debounceRefs.current[currentModuleId]);
    }
    debounceRefs.current[currentModuleId] = setTimeout(() => {
      api.updateModule(currentModuleId, { implementationCode: newCode });
      markTabDirty(currentModuleId, false);
    }, 1000);
  }, [currentModuleId, markTabDirty]);

  const handleOpenVSCode = useCallback(() => {
    if (filePath) window.open(`vscode://file/${filePath}`);
  }, [filePath]);

  // Diff viewer
  const handleShowDiff = useCallback(() => {
    if (!currentModuleId) return;
    const ctx = (nodes.find(n => n.id === currentModuleId)?.data as ModuleData)?.generationContext;
    setDiffOriginal(ctx?.previousCode || '');
    setDiffModified(codeMap[currentModuleId] || '');
    setShowDiff(true);
  }, [currentModuleId, codeMap, nodes]);

  const handleAcceptDiff = useCallback((acceptedCode: string) => {
    if (!currentModuleId) return;
    setCodeMap(prev => ({ ...prev, [currentModuleId]: acceptedCode }));
    api.updateModule(currentModuleId, { implementationCode: acceptedCode });
    markTabDirty(currentModuleId, false);
    setShowDiff(false);
  }, [currentModuleId, markTabDirty]);

  // Tab bar data
  const tabBarData = useMemo(() =>
    openTabs.map(tabId => {
      const node = nodes.find(n => n.id === tabId);
      const data = node?.data as ModuleData | undefined;
      return {
        moduleId: tabId,
        name: data?.name || tabId,
        language: data?.language || 'go',
        isDirty: dirtyTabs.has(tabId),
      };
    }),
    [openTabs, nodes, dirtyTabs]
  );

  if (!moduleData && openTabs.length === 0) {
    return (
      <div style={{
        width: '100%', height: '100%', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 12, color: theme.textMuted,
      }}>
        <div style={{ fontSize: 32, opacity: 0.5 }}>&lt;/&gt;</div>
        <span style={{ fontSize: 14 }}>Select a module to start editing</span>
        <span style={{ fontSize: 11, opacity: 0.6 }}>Click on a module card or use the layer view</span>
      </div>
    );
  }

  const displayModule = moduleData;
  const layer = displayModule ? ((displayModule as any).layer || 'domain') : 'domain';
  const layerConfig = (theme.layer as any)[layer];
  const accentColor = layerConfig?.accent || theme.accent;
  const currentCode = currentModuleId ? (codeMap[currentModuleId] ?? '') : '';
  const currentLang = displayModule ? (LANG_MAP[displayModule.language] || 'go') : 'go';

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
        <button onClick={exitView} style={btnStyle}>← Back</button>
        {displayModule && (
          <>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: accentColor }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: theme.textPrimary }}>{displayModule.name}</span>
            <span style={{ fontSize: 11, color: theme.textMuted }}>({layer} · {displayModule.language})</span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={handleShowDiff} style={{ ...btnStyle, opacity: showDiff ? 0.5 : 1 }} title="Show diff">Show Diff</button>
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

      {/* Tab Bar */}
      <EditorTabBar
        tabs={tabBarData}
        activeTabId={currentModuleId}
        onSelectTab={setActiveTab}
        onCloseTab={storeCloseTab}
      />

      {/* Split: Code editor | Inspector */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Left: Editor area */}
        <div style={{ flex: 1, borderRight: `1px solid ${theme.border}`, position: 'relative', minWidth: 0 }}>
          {/* LSP Provider for language intelligence */}
          {displayModule && (
            <LSPProvider
              language={currentLang}
              moduleId={currentModuleId || ''}
              code={currentCode}
              onDiagnostics={(diagnostics) => {
                setLSPDiagnostics(currentModuleId || '', diagnostics);
              }}
            />
          )}
          {showDiff ? (
            <DiffViewer
              original={diffOriginal}
              modified={diffModified}
              language={currentLang}
              onAccept={handleAcceptDiff}
              onClose={() => setShowDiff(false)}
            />
          ) : MonacoEditor ? (
            <MonacoEditor
              key={currentModuleId}
              height="100%"
              language={currentLang}
              value={currentCode}
              onChange={handleCodeChange}
              theme="aicreator-dark"
              options={{
                minimap: { enabled: true, scale: 1, showSlider: 'always' as const },
                fontSize: 13,
                glyphMargin: true,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 },
                find: {
                  addExtraSpaceOnTop: true,
                  autoFindInSelection: 'never' as const,
                  seedSearchStringFromSelection: 'selection' as const,
                },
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
        <div style={{ width: 380, display: 'flex', flexDirection: 'column', flexShrink: 0, background: theme.bgPanel }}>
          <div style={{ display: 'flex', borderBottom: `1px solid ${theme.border}`, flexShrink: 0 }}>
            {INSPECTOR_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setInspectorTab(tab.key)}
                style={{
                  flex: 1,
                  padding: '8px 2px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: inspectorTab === tab.key ? `2px solid ${theme.accent}` : '2px solid transparent',
                  color: inspectorTab === tab.key ? theme.accent : theme.textSecondary,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: inspectorTab === tab.key ? 600 : 400,
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
            {displayModule && inspectorTab === 'schema' && <SchemaTab moduleData={displayModule} />}
            {displayModule && inspectorTab === 'tests' && <TestsTab moduleData={displayModule} />}
            {displayModule && inspectorTab === 'io' && <IOTab moduleData={displayModule} />}
            {displayModule && inspectorTab === 'metrics' && <MetricsTab moduleData={displayModule} />}
            {displayModule && inspectorTab === 'context' && <ContextTab moduleData={displayModule} moduleId={currentModuleId || ''} />}
            {displayModule && inspectorTab === 'debug' && <DebugPanel moduleId={currentModuleId || ''} />}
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
