import { useMemo, useState } from 'react';
import { useEditorStore, type ModuleData, type LayerName } from '../stores/editor-store';
import { theme } from '../theme';
import { SchemaTab } from '../components/module-inspector/tabs/SchemaTab';
import { MetricsTab } from '../components/module-inspector/tabs/MetricsTab';
import { ContextTab } from '../components/module-inspector/tabs/ContextTab';

type TabKey = 'intro' | 'schema' | 'metrics' | 'deps';
const TABS: { key: TabKey; label: string }[] = [
  { key: 'intro', label: 'Intro' },
  { key: 'schema', label: 'Schema' },
  { key: 'metrics', label: 'Metrics' },
  { key: 'deps', label: 'Dependencies' },
];

const TEST_STATUS: Record<string, { label: string; color: string }> = {
  untested: { label: 'Untested', color: '#9CA3AF' },
  passing: { label: 'Active', color: '#10B981' },
  failing: { label: 'Error', color: '#EF4444' },
  error: { label: 'Error', color: '#EF4444' },
};

export function ModuleEditor() {
  const focusedModuleId = useEditorStore((s) => s.focusedModuleId);
  const nodes = useEditorStore((s) => s.nodes);
  const enterCodeView = useEditorStore((s) => s.enterCodeView);
  const [activeTab, setActiveTab] = useState<TabKey>('intro');

  const moduleNode = useMemo(
    () => nodes.find((n) => n.id === focusedModuleId),
    [nodes, focusedModuleId],
  );
  const data = moduleNode?.data as ModuleData | undefined;

  if (!data) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-sm text-foreground-secondary">模块未找到</p>
      </div>
    );
  }

  const layer = (data.layer || 'domain') as LayerName;
  const config = theme.layer[layer];
  const status = TEST_STATUS[data.testStatus || 'untested'];

  // Derive file list from module data
  const files = [
    { name: `${data.name}.${data.language === 'typescript' ? 'ts' : data.language}`, color: config.accent },
  ];
  const testFiles = [
    { name: `${data.name}.spec.${data.language === 'typescript' ? 'ts' : data.language}`, color: '#EF4444' },
  ];

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Top-right: Back to Home button */}
      <button
        onClick={() => useEditorStore.getState().exitView()}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-surface-sidebar text-xs text-foreground-secondary transition-colors hover:bg-white/5 hover:text-foreground-inverse"
        title="返回主页"
      >
        🏠
      </button>

      {/* Left Panel - Module Files (280px) */}
      <aside className="flex w-[280px] flex-col overflow-hidden bg-surface-sidebar">
        {/* Header */}
        <div className="flex flex-col gap-1 border-b border-border-primary/20 px-4 py-3 pb-2">
          <span className="text-[14px] font-semibold text-foreground-inverse">Module Files</span>
        </div>

        {/* FILES Section */}
        <div className="flex flex-col gap-0.5 px-2 py-2">
          <span className="px-2 font-data text-[11px] font-semibold text-foreground-inverse">FILES</span>
          {files.map((f) => (
            <button
              key={f.name}
              onClick={() => enterCodeView(data.id)}
              className="flex h-9 items-center gap-2 rounded px-2 transition-colors hover:bg-white/5"
            >
              <div className="h-4 w-4 rounded-sm" style={{ backgroundColor: f.color }} />
              <span className="font-data text-[13px] text-foreground-inverse">{f.name}</span>
              <div className="ml-auto h-2 w-2 rounded-full" style={{ backgroundColor: status.color }} />
            </button>
          ))}
        </div>

        {/* TESTS Section */}
        <div className="flex flex-col gap-0.5 px-2 pt-2">
          <span className="px-2 font-data text-[11px] font-semibold text-foreground-inverse">TESTS</span>
          {testFiles.map((t) => (
            <button
              key={t.name}
              className="flex h-9 items-center gap-2 rounded px-2 transition-colors hover:bg-white/5"
            >
              <div className="h-4 w-4 rounded-sm" style={{ backgroundColor: t.color }} />
              <span className="font-data text-[13px] text-foreground-inverse">{t.name}</span>
              <div className="ml-auto h-2 w-2 rounded-full" style={{ backgroundColor: '#F59E0B' }} />
            </button>
          ))}
        </div>
      </aside>

      {/* Center Editor Area (flex) */}
      <main className="flex flex-1 flex-col bg-surface-layer-bg">
        {/* Editor Title */}
        <div className="flex items-center gap-3 px-5 py-3 pb-1">
          <span className="text-xl">📝</span>
          <span className="font-heading text-[16px] font-semibold text-white">{files[0]?.name || 'module'}</span>
        </div>

        {/* Tabs Bar (40px) */}
        <div className="flex h-10">
          <div className="flex h-10 w-[180px] items-center justify-center gap-2 rounded-t-lg bg-surface-layer-bg px-4">
            <span>📄</span>
            <span className="text-sm text-white">{files[0]?.name || 'file'}</span>
            <button className="ml-auto flex h-5 w-5 items-center justify-center rounded text-xs text-white hover:bg-white/10">&times;</button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex flex-1 overflow-auto px-8 pt-6">
          {data.implementationCode ? (
            <div className="flex flex-1 gap-4">
              {/* Line Numbers */}
              <div className="flex w-10 flex-col gap-1 font-mono text-[13px] text-white/40">
                {data.implementationCode.split('\n').map((_, i) => (
                  <span key={i} className="text-right">{i + 1}</span>
                ))}
              </div>
              {/* Code */}
              <pre className="flex-1 font-mono text-[14px] leading-relaxed text-white whitespace-pre overflow-x-auto">
                {data.implementationCode}
              </pre>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-foreground-secondary">
                <span className="text-3xl opacity-30">{'{'}</span>
                <p className="text-sm">暂无代码</p>
                <button
                  onClick={() => enterCodeView(data.id)}
                  className="mt-2 rounded-lg bg-accent-primary/20 px-4 py-2 text-xs font-semibold text-accent-primary transition-colors hover:bg-accent-primary/30"
                >
                  编辑代码 →
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Right Panel - Inspector (320px) */}
      <aside className="flex w-[320px] flex-col overflow-hidden bg-surface-sidebar">
        {/* Tabs Navigation (48px) */}
        <div className="flex h-12 gap-1.5 px-3">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-1 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-surface-layer-bg text-foreground-secondary'
                  : 'text-foreground-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'intro' && (
            <div className="flex flex-col gap-5">
              <h2 className="text-xl font-bold text-white">Module Editor</h2>
              <p className="text-[13px] leading-relaxed text-white">
                A powerful code editor for building and editing modules with real-time validation and autocomplete support.
              </p>
              <h3 className="text-sm font-semibold text-white">Key Features</h3>
              <div className="flex flex-col gap-3">
                {[
                  'Real-time syntax validation and error detection',
                  'Intelligent code completion and suggestions',
                  'Fast module compilation and preview',
                ].map((f) => (
                  <div key={f} className="rounded-lg bg-surface-layer-bg p-3">
                    <p className="text-xs text-white">{f}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2 rounded-lg bg-surface-layer-bg p-4">
                <h3 className="text-sm font-semibold text-white">Module Status</h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">Status</span>
                  <span className="text-xs font-semibold text-white">{status.label}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">Layer</span>
                  <span className="text-xs font-semibold text-white">{layer}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white">Language</span>
                  <span className="text-xs font-semibold text-white">{data.language}</span>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'schema' && <SchemaTab moduleData={data} />}
          {activeTab === 'metrics' && <MetricsTab moduleData={data} />}
          {activeTab === 'deps' && <ContextTab moduleData={data} moduleId={data.id} />}
        </div>
      </aside>
    </div>
  );
}
