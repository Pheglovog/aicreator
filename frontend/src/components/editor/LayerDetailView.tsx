import { useMemo, useState, useCallback } from 'react';
import { useEditorStore, type ModuleData, LAYERS } from '../../stores/editor-store';
import { theme } from '../../theme';

const LAYER_LABELS: Record<string, string> = {
  controller: '1. Controller',
  usecase: '2. Use Case',
  domain: '3. Domain',
  infra: '4. Infrastructure',
};

const LAYER_COLORS: Record<string, string> = {
  controller: '#1E3A5F',
  usecase: '#4A3520',
  domain: '#1E4A3D',
  infra: '#3D2A4A',
};

const TEST_STATUS: Record<string, { label: string; bg: string; textColor: string }> = {
  untested: { label: 'Inactive', bg: '#1A1A1A', textColor: '#9CA3AF' },
  passing: { label: 'Active', bg: '#4A3520', textColor: '#FFFFFF' },
  failing: { label: 'Error', bg: '#3D1E1E', textColor: '#EF4444' },
  error: { label: 'Error', bg: '#3D1E1E', textColor: '#EF4444' },
};

export function LayerDetailView() {
  const focusedLayer = useEditorStore((s) => s.focusedLayer);
  const nodes = useEditorStore((s) => s.nodes);
  const enterLayerView = useEditorStore((s) => s.enterLayerView);
  const enterModuleView = useEditorStore((s) => s.enterModuleView);
  const quickAddModule = useEditorStore((s) => s.quickAddModule);
  const deleteModule = useEditorStore((s) => s.deleteModule);
  const exitView = useEditorStore((s) => s.exitView);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  const layer = focusedLayer || 'domain';
  const config = theme.layer[layer];

  const layerModules = useMemo(
    () => nodes.filter((n) => ((n.data as ModuleData).layer || 'domain') === layer),
    [nodes, layer],
  );

  const handleAddModule = useCallback(async () => {
    await quickAddModule(0, 0, layer);
  }, [layer, quickAddModule]);

  const handleDeleteModule = useCallback(async () => {
    if (!selectedModuleId) return;
    const node = layerModules.find((n) => n.id === selectedModuleId);
    if (!node) return;
    if (confirm(`确定删除模块 "${(node.data as ModuleData).name}"？`)) {
      await deleteModule(selectedModuleId);
      setSelectedModuleId(null);
    }
  }, [selectedModuleId, layerModules, deleteModule]);

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Top-right: Back to Home button */}
      <button
        onClick={exitView}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-surface-sidebar text-xs text-foreground-secondary transition-colors hover:bg-white/5 hover:text-foreground-inverse"
        title="返回主页"
      >
        🏠
      </button>

      {/* Left Sidebar - Layers List */}
      <aside className="flex w-[200px] flex-col bg-surface-sidebar">
        {/* Layers Section */}
        <div className="flex h-10 items-center justify-center border-b border-border-primary/20">
          <span className="font-data text-[11px] font-semibold tracking-wide text-foreground-secondary">LAYERS</span>
        </div>
        <div className="flex flex-col gap-0.5 px-2 py-1">
          {LAYERS.map((l) => {
            const isActive = l === layer;
            return (
              <button
                key={l}
                onClick={() => enterLayerView(l)}
                className={`flex h-9 items-center gap-2 rounded px-3 transition-colors ${
                  isActive ? 'bg-white/5' : 'hover:bg-white/3'
                }`}
              >
                <div className="h-4 w-1 rounded-sm" style={{ background: theme.layer[l].accent }} />
                <span className={`text-[13px] ${isActive ? 'font-medium text-foreground-inverse' : 'text-foreground-inverse/80'}`}>
                  {LAYER_LABELS[l]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Divider */}
        <div className="mx-2 h-px bg-border-primary/20" />

        {/* Templates Section */}
        <div className="flex h-10 items-center justify-center">
          <span className="font-data text-[11px] font-semibold tracking-wide text-foreground-secondary">TEMPLATES</span>
        </div>
        <div className="flex flex-col gap-0.5 px-2 pb-2">
          {['Web App Arch', 'Microservice', 'Event Driven', 'Serverless'].map((t) => (
            <button key={t} className="flex h-8 items-center rounded px-3 text-[13px] text-foreground-secondary transition-colors hover:bg-white/3">
              {t}
            </button>
          ))}
        </div>
      </aside>

      {/* Center Canvas - Module Cards */}
      <main className="flex flex-1 flex-col gap-2 bg-surface-layer-bg p-6">
        {/* Title */}
        <div className="flex items-center px-5 pt-4 pb-2">
          <h1 className="font-heading text-2xl font-bold tracking-[2px] text-foreground-inverse">LAYER EDITOR</h1>
        </div>

        {/* Module Cards Grid */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto pb-2">
          {layerModules.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {layerModules.map((node) => {
                const data = node.data as ModuleData;
                const status = TEST_STATUS[data.testStatus || 'untested'];
                const isSelected = selectedModuleId === node.id;
                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedModuleId(node.id)}
                    onDoubleClick={() => enterModuleView(node.id)}
                    className={`flex w-[270px] cursor-pointer flex-col gap-3 rounded-xl border p-5 transition-all ${
                      isSelected ? 'border-accent-primary/50 ring-1 ring-accent-primary/20' : 'border-border-primary'
                    }`}
                    style={{ background: '#FFFFFF' }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <span className="text-[16px] font-semibold text-foreground-primary">{data.name}</span>
                      <div className="h-8 w-8 rounded-full" style={{ background: LAYER_COLORS[data.layer || 'domain'] }} />
                    </div>
                    {/* Description */}
                    <p className="text-[13px] leading-snug text-foreground-secondary">
                      {data.description || '暂无描述'}
                    </p>
                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-foreground-secondary">{config.label}</span>
                      <span
                        className="rounded-full px-3 py-0.5 text-[11px] font-semibold"
                        style={{ background: status.bg, color: status.textColor }}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-foreground-secondary">
                <span className="text-3xl opacity-30">+</span>
                <p className="text-sm">此层级暂无模块</p>
                <p className="text-xs text-foreground-secondary/50">点击下方按钮添加</p>
              </div>
            </div>
          )}
        </div>

        {/* Module Actions */}
        <div className="flex items-center justify-end gap-3 px-0 pb-2 pt-1">
          <button
            onClick={handleAddModule}
            className="flex h-10 items-center justify-center rounded-lg px-5 text-[14px] font-semibold text-foreground-inverse transition-colors hover:opacity-80"
            style={{ background: LAYER_COLORS[layer] }}
          >
            + Add Module
          </button>
          {selectedModuleId && (
            <button
              onClick={handleDeleteModule}
              className="flex h-10 items-center justify-center rounded-lg border border-border-primary bg-surface-sidebar px-5 text-[14px] font-semibold text-foreground-inverse transition-colors hover:bg-white/5"
            >
              Delete Module
            </button>
          )}
        </div>
      </main>

      {/* Right Sidebar - AI Agent */}
      <aside className="flex w-[320px] flex-col bg-surface-sidebar">
        {/* Chat Header */}
        <div className="flex h-14 items-center gap-3 border-b border-border-primary/20 px-4">
          <div className="h-8 w-8 rounded-full bg-accent-primary" />
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-foreground-inverse">AI Assistant</span>
            <span className="text-[11px] text-foreground-secondary">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
          <div className="flex flex-col gap-3 rounded-xl border border-border-primary bg-surface-sidebar p-4">
            <p className="text-[14px] font-semibold text-foreground-inverse">Hello! I'm your AI design assistant</p>
            <p className="text-[12px] text-foreground-secondary">
              I can help you create and edit layers. Try asking me to add shapes, text, or reorganize your design.
            </p>
          </div>
        </div>

        {/* Input Area */}
        <div className="flex flex-col gap-3 border-t border-border-primary/20 px-4 pb-4">
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 rounded-md border border-border-primary bg-surface-primary px-3 py-1.5 text-[11px] text-foreground-primary">
              ✨ Generate
            </button>
            <button className="flex items-center gap-1.5 rounded-md border border-border-primary bg-surface-primary px-3 py-1.5 text-[11px] text-foreground-primary">
              📝 Explain
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 flex-1 items-center rounded-lg border border-border-primary bg-surface-primary px-3">
              <span className="text-[13px] text-foreground-primary/40">Ask AI to help with layers...</span>
            </div>
            <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-primary text-[18px] text-surface-inverse">
              ↑
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
