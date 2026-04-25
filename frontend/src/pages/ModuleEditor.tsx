import { useState } from 'react';

type RightTab = 'intro' | 'schema' | 'metrics' | 'deps';

export function ModuleEditor() {
  const [activeTab, setActiveTab] = useState<RightTab>('intro');

  return (
    <div className="flex h-[900px] w-[1440px] flex-col bg-surface-inverse">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Files & Tests */}
        <aside className="flex w-[280px] flex-col overflow-hidden rounded-lg bg-surface-sidebar">
          {/* Panel Header */}
          <div className="flex flex-col gap-1 border-b border-border-primary px-4 py-3 pb-2">
            <span className="text-sm font-semibold text-foreground-inverse">Module Files</span>
          </div>

          {/* Files Section */}
          <div className="flex flex-col gap-0.5 px-2 py-2">
            <span className="px-2 font-data text-[11px] font-semibold text-foreground-inverse">FILES</span>
            {[
              { name: 'UserController.ts', color: '#4A3520', statusColor: '#FF9800' },
              { name: 'AuthMiddleware.ts', color: '#1E3A5F', statusColor: '#FF9800' },
              { name: 'UserRepository.ts', color: '#3D2A4A', statusColor: '#F59E0B' },
            ].map((f) => (
              <div key={f.name} className="flex h-9 cursor-pointer items-center gap-2 rounded px-2 hover:bg-white/5">
                <div className="h-4 w-4 rounded-sm" style={{ backgroundColor: f.color }} />
                <span className="font-data text-[13px] text-foreground-inverse">{f.name}</span>
                <div className="ml-auto h-2 w-2 rounded-full" style={{ backgroundColor: f.statusColor }} />
              </div>
            ))}
          </div>

          {/* Tests Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2">
            <span className="px-2 font-data text-[11px] font-semibold text-foreground-inverse">TESTS</span>
            {[
              { name: 'UserController.test.ts', color: '#1E4A3D', statusColor: '#FF9800' },
              { name: 'AuthMiddleware.test.ts', color: '#1E4A3D', statusColor: '#9CA3AF' },
            ].map((t) => (
              <div key={t.name} className="flex h-9 cursor-pointer items-center gap-2 rounded px-2 hover:bg-white/5">
                <div className="h-4 w-4 rounded-sm" style={{ backgroundColor: t.color }} />
                <span className="font-data text-[13px] text-foreground-inverse">{t.name}</span>
                <div className="ml-auto h-2 w-2 rounded-full" style={{ backgroundColor: t.statusColor }} />
              </div>
            ))}
          </div>
        </aside>

        {/* Center Editor Area */}
        <main className="flex flex-1 flex-col bg-surface-layer-bg">
          {/* Editor Title */}
          <div className="flex items-center gap-3 px-5 py-4 pb-2">
            <span className="text-xl">&#128221;</span>
            <span className="font-heading text-base font-semibold text-white">module_editor.ts</span>
          </div>

          {/* Tabs Bar */}
          <div className="flex h-10">
            <div className="flex h-10 w-[180px] items-center justify-center gap-2 bg-surface-layer-bg rounded-t-lg px-4">
              <span>&#128196;</span>
              <span className="text-sm text-white">module_editor.ts</span>
              <button className="ml-auto flex h-5 w-5 items-center justify-center rounded text-xs text-white hover:bg-white/10">&times;</button>
            </div>
            <div className="flex h-10 w-[180px] items-center justify-center gap-2 bg-surface-sidebar rounded-t-lg px-4">
              <span>&#128196;</span>
              <span className="text-sm text-white">types.ts</span>
              <button className="ml-auto flex h-5 w-5 items-center justify-center rounded text-xs text-white hover:bg-white/10">&times;</button>
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex flex-1 overflow-hidden px-8 pt-6">
            {/* Line Numbers */}
            <div className="mr-6 flex w-10 flex-col gap-1 font-mono text-[13px] text-white">
              {Array.from({ length: 20 }, (_, i) => (
                <span key={i} className="text-right">{i + 1}</span>
              ))}
            </div>
            {/* Code Content */}
            <div className="flex-1 font-mono text-[14px] leading-relaxed text-white">
              <CodeLine text="import { Module } from './types';" />
              <CodeLine text="" />
              <CodeLine text="export class ModuleEditor {" highlight />
              <CodeLine text="  private module: Module;" />
              <CodeLine text="  constructor(module: Module) {" />
              <CodeLine text="    this.module = module;" />
              <CodeLine text="  }" />
              <CodeLine text="" />
              <CodeLine text="  edit(code: string): Result {" highlight />
              <CodeLine text="    // validate and apply changes" />
              <CodeLine text="    return this.validate(code);" />
              <CodeLine text="  }" />
              <CodeLine text="" />
              <CodeLine text="  private validate(code: string): Result {" highlight />
              <CodeLine text="    // syntax & type checking" />
              <CodeLine text="    return { valid: true, errors: [] };" />
              <CodeLine text="  }" />
              <CodeLine text="}" />
            </div>
          </div>
        </main>

        {/* Right Panel - Multi Tab Inspector */}
        <aside className="flex w-[320px] flex-col overflow-hidden rounded-lg bg-surface-sidebar">
          {/* Tabs Navigation */}
          <nav className="flex h-12 gap-1.5 px-3">
            {([
              { key: 'intro' as const, icon: '&#128214;', label: 'Intro' },
              { key: 'schema' as const, icon: '&#128203;', label: 'Schema' },
              { key: 'metrics' as const, icon: '&#128202;', label: 'Metrics' },
              { key: 'deps' as const, icon: '&#128279;', label: 'Deps' },
            ]).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === tab.key
                    ? 'bg-surface-layer-bg text-foreground-secondary'
                    : 'bg-transparent text-foreground-secondary'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === 'intro' && <IntroContent />}
            {activeTab === 'schema' && <SchemaContent />}
            {activeTab === 'metrics' && <MetricsContent />}
            {activeTab === 'deps' && <DepsContent />}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---- Tab Contents ---- */

function IntroContent() {
  return (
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

      {/* Status Section */}
      <div className="rounded-lg bg-surface-layer-bg p-4">
        <h3 className="mb-3 text-sm font-semibold text-white">Module Status</h3>
        <div className="flex flex-col gap-2">
          <StatusRow label="Status" value="Active" />
          <StatusRow label="Version" value="v2.1.0" />
        </div>
      </div>
    </div>
  );
}

function SchemaContent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span>&#128203;</span>
        <h2 className="text-base font-semibold text-foreground-secondary">Schema</h2>
      </div>
      <div className="rounded-md bg-surface-layer-bg p-3">
        <div className="flex flex-col gap-2">
          <SchemaField name="module_id" type="UUID" typeColor="#FF9800" />
          <SchemaField name="name" type="String(255)" typeColor="#4A3520" />
          <SchemaField name="config" type="JSON" typeColor="#1E3A5F" />
        </div>
      </div>
    </div>
  );
}

function MetricsContent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span>&#128202;</span>
        <h2 className="text-base font-semibold text-foreground-primary">Metrics</h2>
      </div>
      <div className="rounded-md bg-surface-layer-bg p-3">
        <div className="flex flex-col gap-3">
          <MetricItem label="Execution Time" value="45ms" />
          <MetricItem label="Memory Usage" value="128 MB" />
        </div>
      </div>
    </div>
  );
}

function DepsContent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span>&#128279;</span>
        <h2 className="text-base font-semibold text-foreground-primary">Dependencies</h2>
      </div>

      <p className="text-xs font-semibold text-foreground-primary">Upstream (2)</p>
      <div className="flex flex-col gap-1.5">
        {['auth-module', 'utils-shared'].map((d) => (
          <DepItem key={d} name={d} />
        ))}
      </div>

      <p className="pt-1 text-xs font-semibold text-foreground-primary">Downstream (3)</p>
      <div className="flex flex-col gap-1.5">
        {['api-client', 'ui-components'].map((d) => (
          <DepItem key={d} name={d} />
        ))}
      </div>
    </div>
  );
}

/* ---- Sub Components ---- */

function CodeLine({ text, highlight }: { text: string; highlight?: boolean }) {
  return (
    <div className={highlight ? 'font-semibold' : ''}>
      {text || '\u00A0'}
    </div>
  );
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-white">{label}</span>
      <span className="text-xs font-semibold text-white">{value}</span>
    </div>
  );
}

function SchemaField({ name, type, typeColor }: { name: string; type: string; typeColor: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-mono text-xs text-foreground-secondary">{name}</span>
      <span className="text-[11px]" style={{ color: typeColor }}>{type}</span>
    </div>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] text-foreground-secondary">{label}</span>
      <span className="text-lg font-semibold text-foreground-primary">{value}</span>
    </div>
  );
}

function DepItem({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 rounded bg-surface-layer-bg p-2">
      <span className="text-xs">&#128230;</span>
      <span className="text-xs text-foreground-primary">{name}</span>
    </div>
  );
}
