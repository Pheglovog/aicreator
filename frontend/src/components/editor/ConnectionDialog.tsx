import { useState, useMemo } from 'react';
import { api } from '../../api/client';
import { useEditorStore, type LayerName } from '../../stores/editor-store';
import { theme } from '../../theme';
import { validateConnection } from '../../utils/connection-validation';

interface ConnectionDialogProps {
  sourceModuleId: string;
  onClose: () => void;
}

interface TargetOption {
  id: string;
  name: string;
  layer: LayerName;
  inputSchema: Record<string, any>;
  schemaSummary: string;
}

export function ConnectionDialog({ sourceModuleId, onClose }: ConnectionDialogProps) {
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const addConnection = useEditorStore((s) => s.addConnection);
  const projectId = useEditorStore((s) => s.projectId);

  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const sourceNode = nodes.find((n) => n.id === sourceModuleId);
  const sourceLayer = (sourceNode?.data as any)?.layer as LayerName | undefined;
  const sourcePriority = sourceLayer ? (useEditorStore.getState() as any).layerPriority?.[sourceLayer] ?? 99 : 99;

  const targets: TargetOption[] = useMemo(() => {
    if (!sourceLayer || !projectId) return [];

    const existingTargetIds = new Set(
      edges.filter((e) => e.source === sourceModuleId).map((e) => e.target)
    );

    return nodes
      .filter((n) => {
        if (n.id === sourceModuleId) return false;
        if (existingTargetIds.has(n.id)) return false;
        const nodeData = n.data as any;
        const targetLayer = nodeData.layer as LayerName;
        const targetPriority = (useEditorStore.getState() as any).layerPriority?.[targetLayer] ?? 99;
        return targetPriority > sourcePriority;
      })
      .map((n) => {
        const d = n.data as any;
        const schemaKeys = Object.keys(d.inputSchema || {});
        return {
          id: n.id,
          name: d.name,
          layer: d.layer,
          inputSchema: d.inputSchema || {},
          schemaSummary: schemaKeys.length > 0 ? schemaKeys.join(', ') : '(empty)',
        };
      });
  }, [nodes, edges, sourceModuleId, sourceLayer, projectId]);

  const handleConnect = async () => {
    if (!selectedTarget || !projectId || connecting) return;
    setConnecting(true);

    try {
      const connection = await api.createConnection(projectId, {
        sourceModuleId,
        targetModuleId: selectedTarget,
      });

      const targetNode = nodes.find((n) => n.id === selectedTarget);
      let validationData: Record<string, any> = {};
      if (sourceNode && targetNode) {
        const result = validateConnection(
          (sourceNode.data as any).outputSchema || {},
          (targetNode.data as any).inputSchema || {}
        );
        validationData = {
          _validationStatus: result.valid ? 'valid' : 'invalid',
          _validationErrors: result.errors,
        };
      }

      addConnection({
        id: connection.id,
        source: sourceModuleId,
        target: selectedTarget,
        sourceHandle: '__output',
        targetHandle: '__input',
        type: 'dataFlow',
        data: validationData,
      });

      onClose();
    } catch (err) {
      console.error('Failed to create connection:', err);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: theme.bgCard,
          border: `1px solid ${theme.border}`,
          borderRadius: 'var(--radius-lg)',
          width: 420,
          maxHeight: 480,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: theme.textPrimary }}>
            连接到目标模块
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', color: theme.textMuted,
              cursor: 'pointer', fontSize: 18, lineHeight: 1,
            }}
          >
            &times;
          </button>
        </div>

        {/* Source info */}
        <div style={{
          padding: '12px 20px',
          fontSize: 12,
          color: theme.textMuted,
          borderBottom: `1px solid ${theme.border}`,
        }}>
          从 <strong style={{ color: theme.textPrimary }}>{sourceNode?.data?.name || sourceModuleId}</strong>{' '}
          ({sourceLayer}) 连接
        </div>

        {/* Target list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {targets.length === 0 ? (
            <div style={{
              padding: 32, textAlign: 'center',
              color: theme.textMuted, fontSize: 13,
            }}>
              没有可连接的目标模块
            </div>
          ) : (
            targets.map((t) => {
              const layerCfg = theme.layer[t.layer];
              const isSelected = selectedTarget === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTarget(t.id)}
                  style={{
                    padding: '10px 20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: isSelected ? 'rgba(255,255,255,0.06)' : 'transparent',
                    transition: 'background 0.1s',
                  }}
                >
                  <div style={{
                    width: 16, height: 16, borderRadius: '50%',
                    border: isSelected ? `2px solid ${layerCfg?.accent || theme.accent}` : `2px solid transparent`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {isSelected && <div style={{ width: 8, height: 8, borderRadius: '50%', background: layerCfg?.accent || theme.accent }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: theme.textPrimary }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>
                      输入: {t.schemaSummary}
                    </div>
                  </div>
                  <span style={{
                    fontSize: 10, padding: '2px 8px', borderRadius: 4,
                    background: (layerCfg?.border || theme.border),
                    color: layerCfg?.accent || theme.textMuted,
                    fontWeight: 500,
                  }}>
                    {t.layer}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 20px',
          borderTop: `1px solid ${theme.border}`,
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${theme.border}`,
              background: 'transparent',
              color: theme.textPrimary,
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            取消
          </button>
          <button
            onClick={handleConnect}
            disabled={!selectedTarget || connecting}
            style={{
              padding: '6px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: selectedTarget && !connecting ? theme.accent : theme.textMuted,
              color: '#000',
              cursor: selectedTarget && !connecting ? 'pointer' : 'not-allowed',
              fontSize: 12,
              fontWeight: 600,
              opacity: (!selectedTarget || connecting) ? 0.5 : 1,
            }}
          >
            {connecting ? '连接中...' : '连接'}
          </button>
        </div>
      </div>
    </div>
  );
}
