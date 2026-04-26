import { useProjectStore } from '../stores/project-store';
import { useEditorStore } from '../stores/editor-store';
import { MainProjectView } from './MainProjectView';
import { CodeEditor } from './CodeEditor';
import { LayerDetailView } from '../components/editor/LayerDetailView';
import { ModuleEditor } from './ModuleEditor';
import { StatusBar } from './StatusBar';

export function ProjectShell() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const closeProject = useProjectStore((s) => s.closeProject);
  const viewMode = useEditorStore((s) => s.viewMode);
  const focusedLayer = useEditorStore((s) => s.focusedLayer);
  const focusedModuleId = useEditorStore((s) => s.focusedModuleId);
  const nodes = useEditorStore((s) => s.nodes);
  const exitView = useEditorStore((s) => s.exitView);

  const moduleName = focusedModuleId
    ? nodes.find((n) => n.id === focusedModuleId)?.data?.name || ''
    : '';
  const layerLabel = focusedLayer
    ? focusedLayer.charAt(0).toUpperCase() + focusedLayer.slice(1)
    : '';

  return (
    <div className="flex h-full w-full flex-col bg-surface-inverse">
      {/* Header */}
      <header
        className="flex items-center justify-between border-b border-border-primary bg-surface-sidebar px-4"
        style={{ height: 'var(--header-height)' }}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={closeProject}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            title="Back to Welcome"
          >
            <div className="h-4 w-4 rounded bg-accent-primary" />
            <span className="font-data text-sm font-semibold text-foreground-inverse">
              {currentProject?.name || 'Project'}
            </span>
          </button>

          {/* Breadcrumb */}
          <nav className="ml-3 flex items-center gap-1 text-xs text-foreground-secondary">
            {viewMode !== 'overview' && (
              <button
                onClick={() => {
                  // Navigate back to overview from any sub-view
                  let maxIter = 10;
                  while (useEditorStore.getState().viewMode !== 'overview' && maxIter-- > 0) {
                    useEditorStore.getState().exitView();
                  }
                }}
                className="hover:text-foreground-inverse transition-colors"
              >
                Overview
              </button>
            )}
            {viewMode === 'code' && (
              <>
                <span className="text-border-primary">/</span>
                <span className="text-foreground-inverse">{moduleName}</span>
              </>
            )}
            {viewMode === 'layer' && (
              <>
                <span className="text-border-primary">/</span>
                <span className="text-foreground-inverse">{layerLabel}</span>
              </>
            )}
            {viewMode === 'module' && (
              <>
                <span className="text-border-primary">/</span>
                {focusedLayer && (
                  <>
                    <button
                      onClick={exitView}
                      className="hover:text-foreground-inverse transition-colors"
                    >
                      {layerLabel}
                    </button>
                    <span className="text-border-primary">/</span>
                  </>
                )}
                <span className="text-foreground-inverse">{moduleName}</span>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {viewMode === 'overview' && <MainProjectView />}
        {viewMode === 'code' && <CodeEditor />}
        {viewMode === 'layer' && <LayerDetailView />}
        {viewMode === 'module' && <ModuleEditor />}
      </div>

      {/* Global StatusBar */}
      <StatusBar />
    </div>
  );
}
