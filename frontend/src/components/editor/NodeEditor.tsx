import { LAYERS } from '../../stores/editor-store';
import { useEditorStore } from '../../stores/editor-store';
import { LayerPanel } from './LayerPanel';
import { LayerDetailView } from './LayerDetailView';
import { ModuleFullscreenView } from './ModuleFullscreenView';
import { ConnectionDialog } from './ConnectionDialog';

export function NodeEditor() {
  const viewMode = useEditorStore(s => s.viewMode);
  const connectionDialogSource = useEditorStore(s => s.connectionDialogSource);
  const closeConnectionDialog = useEditorStore(s => s.closeConnectionDialog);

  if (viewMode === 'module') {
    return (
      <>
        <ModuleFullscreenView />
        {connectionDialogSource && (
          <ConnectionDialog sourceModuleId={connectionDialogSource} onClose={closeConnectionDialog} />
        )}
      </>
    );
  }

  if (viewMode === 'layer') {
    return (
      <>
        <LayerDetailView />
        {connectionDialogSource && (
          <ConnectionDialog sourceModuleId={connectionDialogSource} onClose={closeConnectionDialog} />
        )}
      </>
    );
  }

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {LAYERS.map(layer => (
        <LayerPanel key={layer} layer={layer} />
      ))}
      {connectionDialogSource && (
        <ConnectionDialog sourceModuleId={connectionDialogSource} onClose={closeConnectionDialog} />
      )}
    </div>
  );
}
