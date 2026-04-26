import { useMemo, useState } from 'react';
import { useEditorStore, type ModuleData, type LayerName, LAYERS } from '../stores/editor-store';
import { theme } from '../theme';
import { groupNodesByLayer } from '../utils/group-nodes';

const LAYER_META: Record<string, { title: string; description: string; gradientFrom: string; gradientTo: string }> = {
  controller: {
    title: 'Controller Layer',
    description: 'HTTP handlers, routing, request validation',
    gradientFrom: '#1E3A5F',
    gradientTo: '#152a45',
  },
  usecase: {
    title: 'Usecase Layer',
    description: 'Business logic, application services, orchestration',
    gradientFrom: '#3D1E5F',
    gradientTo: '#2d1545',
  },
  domain: {
    title: 'Domain Layer',
    description: 'Entities, value objects, domain events',
    gradientFrom: '#1E4A3D',
    gradientTo: '#143828',
  },
  infra: {
    title: 'Infrastructure Layer',
    description: 'DB access, external APIs, messaging',
    gradientFrom: '#4A3520',
    gradientTo: '#3D2A1A',
  },
};

const SECTION_CONFIG = {
  files: { icon: '📁', label: 'PROJECT FILES', color: '#3B82F6', bg: '#1E3A5F', text: '#E0F2FE' },
  constitution: { icon: '📜', label: 'CONSTITUTION', color: '#F59E0B', bg: '#92400E', text: '#FEF3C7' },
  skills: { icon: '⚡', label: 'SKILLS', color: '#10B981', bg: '#065F46', text: '#D1FAE5' },
  deps: { icon: '📂', label: 'DEPENDENCIES', color: '#9CA3AF', bg: 'transparent', text: '#9CA3AF' },
};

export function MainProjectView() {
  const nodes = useEditorStore((s) => s.nodes);
  const enterLayerView = useEditorStore((s) => s.enterLayerView);
  const enterModuleView = useEditorStore((s) => s.enterModuleView);
  const enterCodeView = useEditorStore((s) => s.enterCodeView);
  const [selectedLayer, setSelectedLayer] = useState<LayerName | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const grouped = useMemo(() => groupNodesByLayer(nodes), [nodes]);
  const totalModules = nodes.length;

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left Sidebar - Explorer */}
      <aside className="flex w-[180px] flex-col overflow-y-auto bg-surface-sidebar pb-2">
        {/* Header */}
        <div className="flex h-12 items-center justify-between px-4">
          <span className="font-data text-[10px] font-semibold uppercase tracking-[1.2px] text-foreground-secondary">EXPLORER</span>
          <span className="text-[10px] text-foreground-secondary">≡</span>
        </div>

        {/* FILES Section */}
        <SidebarSection config={SECTION_CONFIG.files} count={totalModules}>
          {nodes.map((node) => {
            const data = node.data as ModuleData;
            const layerConfig = theme.layer[data.layer || 'domain'];
            const isSelected = selectedFileId === node.id;
            return (
              <button
                key={node.id}
                onClick={() => {
                  setSelectedFileId(node.id);
                  enterCodeView(node.id);
                }}
                className={`flex h-7 w-full items-center gap-2 rounded px-3 transition-colors ${
                  isSelected
                    ? 'border border-accent-primary bg-[#1A1A1A]'
                    : 'border border-transparent hover:bg-[#0F0F0F]'
                }`}
              >
                <div className="h-3.5 w-3.5 shrink-0 rounded-sm" style={{ background: layerConfig.accent }} />
                <span className="truncate font-data text-[11px] text-foreground-inverse">{data.name}</span>
                {isSelected && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-primary" />}
              </button>
            );
          })}
        </SidebarSection>

        {/* CONSTITUTION Section */}
        <SidebarSection config={SECTION_CONFIG.constitution} count={2}>
          <SidebarItem iconColor="#9CA3AF" label="principles.md" />
          <SidebarItem iconColor="#9CA3AF" label="values.md" />
        </SidebarSection>

        {/* SKILLS Section */}
        <SidebarSection config={SECTION_CONFIG.skills} count={2}>
          <SidebarItem iconColor="#9CA3AF" label="active-skills.json" />
          <SidebarItem iconColor="#9CA3AF" label="skills.schema.json" />
        </SidebarSection>

        {/* DEPS Section */}
        <SidebarSection config={SECTION_CONFIG.deps}>
          <span className="px-3 py-1 text-[11px] text-foreground-secondary/50">No dependencies yet</span>
        </SidebarSection>
      </aside>

      {/* Center - Layer Cards */}
      <main className="relative flex flex-1 flex-col overflow-y-auto bg-gradient-to-b from-surface-layer-bg to-[#0f1419]">
        {/* Title */}
        <div className="flex items-center gap-3 px-6 py-4">
          <span className="font-heading text-lg font-semibold text-foreground-inverse">Layer Architecture</span>
          <span className="rounded-full bg-accent-primary/20 px-2 py-0.5 text-xs text-accent-primary">{LAYERS.length} layers</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-foreground-secondary">{totalModules} modules</span>
        </div>

        {/* Layer Cards */}
        <div className="flex flex-col gap-6 px-6 pb-6">
          {LAYERS.map((layer) => {
            const meta = LAYER_META[layer];
            const config = theme.layer[layer];
            const modules = grouped[layer] || [];

            return (
              <div
                key={layer}
                onClick={() => {
                  setSelectedLayer(layer);
                  enterLayerView(layer);
                }}
                className="group relative flex h-[180px] cursor-pointer gap-3 rounded-lg border border-white/10 p-6 transition-all hover:border-white/20"
                style={{
                  background: `linear-gradient(135deg, ${meta.gradientFrom}, ${meta.gradientTo})`,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                }}
              >
                {/* Card Content */}
                <div className="relative flex flex-1 flex-col justify-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ background: config.accent }} />
                    <h3 className="font-heading text-base font-semibold text-white">{meta.title}</h3>
                  </div>
                  <p className="text-[13px] leading-snug text-white/60 pl-[18px]">{meta.description}</p>

                  {modules.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5 pl-[18px]">
                      {modules.map((m) => (
                        <button
                          key={m.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLayer(layer);
                            enterModuleView(m.id);
                          }}
                          className="rounded bg-white/10 px-2.5 py-1 font-data text-[11px] text-white/80 transition-colors hover:bg-white/20"
                        >
                          {m.name}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[13px] text-white/30 pl-[18px]">暂无模块</p>
                  )}
                </div>

                {/* Enter hint */}
                <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-white/40">点击进入 →</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Right Sidebar - Properties */}
      <aside className="flex w-[320px] flex-col bg-surface-sidebar">
        <div className="flex h-9 items-center justify-between border-b border-border-primary/20 px-4 py-3">
          <span className="text-sm font-medium text-foreground-inverse">Properties</span>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {selectedLayer ? (
            <PropertiesContent layer={selectedLayer} modules={grouped[selectedLayer] || []} />
          ) : (
            <div className="rounded-lg bg-surface-layer-bg p-4">
              <p className="text-sm text-foreground-secondary">选择层级或模块查看详情</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function SidebarSection({ config, count, children }: {
  config: typeof SECTION_CONFIG.files;
  count?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex flex-col gap-0.5 px-2 py-1">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-8 items-center gap-1.5 rounded px-2 transition-colors hover:opacity-80"
        style={{
          background: config.bg !== 'transparent' ? `linear-gradient(180deg, ${config.bg}, ${config.bg})` : undefined,
          opacity: config.bg === 'transparent' ? 0.7 : undefined,
          border: `1px solid ${config.color}33`,
        }}
      >
        <span className="text-[8px]" style={{ color: config.color }}>{open ? '▼' : '▶'}</span>
        <span className="text-[12px]">{config.icon}</span>
        <span className="text-[10px] font-semibold tracking-wide" style={{ color: config.text }}>{config.label}</span>
        {count !== undefined && <span className="ml-auto text-[9px] text-foreground-secondary/60">{count}</span>}
      </button>
      {open && children}
    </div>
  );
}

function SidebarItem({ iconColor, label }: { iconColor: string; label: string }) {
  return (
    <div className="flex h-7 items-center gap-2 rounded px-3">
      <div className="h-3.5 w-3.5 rounded-sm" style={{ background: iconColor, opacity: 0.7 }} />
      <span className="truncate font-data text-[11px] text-foreground-secondary">{label}</span>
    </div>
  );
}

function PropertiesContent({ layer, modules }: { layer: LayerName; modules: ModuleData[] }) {
  const meta = LAYER_META[layer];
  const config = theme.layer[layer];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="h-3 w-3 rounded-full" style={{ background: config.accent }} />
        <span className="text-sm font-semibold text-foreground-inverse">{meta.title}</span>
      </div>
      <p className="text-xs text-foreground-secondary">{meta.description}</p>
      <div className="rounded-lg bg-surface-layer-bg p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-foreground-secondary">模块数量</span>
          <span className="text-sm font-semibold text-foreground-inverse">{modules.length}</span>
        </div>
      </div>
      {modules.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs text-foreground-secondary">模块列表</span>
          {modules.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded bg-surface-layer-bg px-2 py-1.5">
              <div className="h-2 w-2 rounded-full" style={{ background: config.accent }} />
              <span className="font-data text-[11px] text-foreground-inverse">{m.name}</span>
              <span className="ml-auto text-[10px] text-foreground-secondary">{m.language}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
