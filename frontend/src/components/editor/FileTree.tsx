import { useMemo } from 'react';
import { useEditorStore, LAYERS } from '../../stores/editor-store';
import { theme } from '../../theme';
import { groupNodesByLayer } from '../../utils/group-nodes';

interface FileTreeProps {
  onFileClick: (moduleId: string) => void;
  activeModuleId?: string | null;
}

const LAYER_LABELS: Record<string, string> = {
  controller: 'CONTROLLER',
  usecase: 'USECASE',
  domain: 'DOMAIN',
  infra: 'INFRA',
};

export function FileTree({ onFileClick, activeModuleId }: FileTreeProps) {
  const nodes = useEditorStore((s) => s.nodes);
  const grouped = useMemo(() => groupNodesByLayer(nodes), [nodes]);

  return (
    <aside className="flex w-[180px] flex-col bg-surface-sidebar overflow-y-auto">
      <div className="flex h-10 items-center justify-between px-4 py-3">
        <span className="font-caption text-[10px] font-semibold uppercase tracking-widest text-foreground-secondary">
          EXPLORER
        </span>
      </div>

      {LAYERS.map((layer) => {
        const config = theme.layer[layer];
        const modules = grouped[layer] || [];
        if (modules.length === 0) return null;

        return (
          <div key={layer} className="flex flex-col gap-0.5 px-2 pb-2">
            <div className="flex items-center gap-1.5 px-2 py-1">
              <div className="h-2 w-2 rounded-full" style={{ background: config.accent }} />
              <span className="font-data text-[10px] font-semibold uppercase tracking-wide text-foreground-secondary">
                {LAYER_LABELS[layer]}
              </span>
              <span className="text-[9px] text-foreground-secondary/50">({modules.length})</span>
            </div>
            {modules.map((m) => (
              <button
                key={m.id}
                onClick={() => onFileClick(m.id)}
                className={`flex h-8 items-center gap-2 rounded px-2 text-left transition-colors hover:bg-white/5 ${
                  activeModuleId === m.id ? 'bg-white/8 border border-accent-primary/30' : ''
                }`}
              >
                <div className="h-3 w-3 rounded-sm" style={{ background: config.accent }} />
                <span className="font-data text-[11px] text-foreground-secondary truncate">{m.name}</span>
              </button>
            ))}
          </div>
        );
      })}
    </aside>
  );
}
