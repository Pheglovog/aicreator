import { useProjectStore } from '../stores/project-store';
import { useEditorStore } from '../stores/editor-store';
import { useLSPDiagnostics } from '../stores/lsp-diagnostics-store';
import { useDebugStore } from '../stores/debug-store';

export function StatusBar() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const viewMode = useEditorStore((s) => s.viewMode);
  const focusedLayer = useEditorStore((s) => s.focusedLayer);
  const focusedModuleId = useEditorStore((s) => s.focusedModuleId);
  const nodes = useEditorStore((s) => s.nodes);
  const getGlobalSummary = useLSPDiagnostics((s) => s.getGlobalSummary);
  const executionState = useDebugStore((s) => s.executionState);

  const summary = getGlobalSummary();
  const moduleName = focusedModuleId
    ? nodes.find((n) => n.id === focusedModuleId)?.data?.name || focusedModuleId
    : '';

  const viewLabel =
    viewMode === 'overview'
      ? 'Overview'
      : viewMode === 'layer'
        ? `${(focusedLayer || '').charAt(0).toUpperCase() + (focusedLayer || '').slice(1)} Layer`
        : viewMode === 'code'
          ? `Code: ${moduleName}`
          : moduleName;

  const debugLabel =
    executionState === 'idle'
      ? ''
      : executionState === 'running'
        ? 'Running'
        : executionState === 'paused'
          ? 'Paused'
          : 'Stopped';

  return (
    <div
      className="flex items-center justify-between border-t border-border-primary bg-surface-sidebar px-3 font-data text-[11px]"
      style={{ height: 'var(--statusbar-height)' }}
    >
      {/* Left: project + view */}
      <div className="flex items-center gap-3">
        <span className="text-foreground-secondary">
          {currentProject?.name || 'No Project'}
        </span>
        <span className="text-border-primary">|</span>
        <span className="text-accent-primary">{viewLabel}</span>
      </div>

      {/* Center: LSP diagnostics */}
      <div className="flex items-center gap-3">
        {summary.errors > 0 && (
          <span className="text-red-400">{summary.errors} errors</span>
        )}
        {summary.warnings > 0 && (
          <span className="text-yellow-400">{summary.warnings} warnings</span>
        )}
        {summary.errors === 0 && summary.warnings === 0 && (
          <span className="text-emerald-400">No issues</span>
        )}
      </div>

      {/* Right: debug + shortcuts */}
      <div className="flex items-center gap-3">
        {debugLabel && (
          <>
            <span
              className={
                executionState === 'paused'
                  ? 'text-yellow-400'
                  : executionState === 'running'
                    ? 'text-emerald-400'
                    : 'text-foreground-secondary'
              }
            >
              {debugLabel}
            </span>
            <span className="text-border-primary">|</span>
          </>
        )}
        <span className="text-foreground-secondary">
          Ctrl+Shift+N New | Ctrl+O Open
        </span>
      </div>
    </div>
  );
}
