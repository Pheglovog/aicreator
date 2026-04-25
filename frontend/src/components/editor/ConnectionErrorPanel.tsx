import { useEditorStore } from '../../stores/editor-store';
import { theme } from '../../theme';

interface ConnectionErrorPanelProps {
  edgeId: string;
  onClose: () => void;
}

export function ConnectionErrorPanel({ edgeId, onClose }: ConnectionErrorPanelProps) {
  const edges = useEditorStore(s => s.edges);
  const nodes = useEditorStore(s => s.nodes);
  const removeConnection = useEditorStore(s => s.removeConnection);

  const edge = edges.find(e => e.id === edgeId);
  if (!edge) return null;

  const sourceNode = nodes.find(n => n.id === edge.source);
  const targetNode = nodes.find(n => n.id === edge.target);
  const errors: string[] = (edge.data as any)?._validationErrors || [];
  const sourceName = sourceNode?.data?.name || edge.source;
  const targetName = targetNode?.data?.name || edge.target;

  const handleDelete = async () => {
    await removeConnection(edgeId);
    onClose();
  };

  return (
    <div style={{
      position: 'absolute',
      right: 16,
      top: 60,
      width: 320,
      background: theme.bgCard,
      border: `1px solid ${theme.error}`,
      borderRadius: 8,
      zIndex: 100,
      boxShadow: `0 4px 20px rgba(0,0,0,0.5)`,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '10px 14px',
        background: `${theme.error}22`,
        borderBottom: `1px solid ${theme.error}44`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: theme.error }}>
          Connection Error
        </span>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: theme.textMuted, cursor: 'pointer', fontSize: 14 }}
        >
          ×
        </button>
      </div>

      <div style={{ padding: '10px 14px' }}>
        <div style={{ fontSize: 11, color: theme.textSecondary, marginBottom: 8 }}>
          <span style={{ color: theme.textPrimary }}>{sourceName}</span>
          <span style={{ margin: '0 6px' }}>→</span>
          <span style={{ color: theme.textPrimary }}>{targetName}</span>
        </div>

        {errors.map((err, i) => (
          <div key={i} style={{
            fontSize: 11, color: theme.error, lineHeight: '18px',
            padding: '2px 0',
          }}>
            {err}
          </div>
        ))}

        <div style={{
          marginTop: 12, borderTop: `1px solid ${theme.border}`,
          paddingTop: 10,
        }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', marginBottom: 6 }}>
            Solutions
          </div>
          {[
            `Edit "${sourceName}" output schema`,
            `Edit "${targetName}" input schema`,
            'Add adapter module between',
          ].map((suggestion, i) => (
            <button
              key={i}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '5px 8px',
                background: 'none',
                border: `1px solid ${theme.border}`,
                borderRadius: 4,
                color: theme.textSecondary,
                fontSize: 11,
                cursor: 'pointer',
                marginBottom: 4,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = theme.accent + '22'; e.currentTarget.style.color = theme.accent; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = theme.textSecondary; }}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={smallBtnStyle}>Dismiss</button>
          <button onClick={handleDelete} style={{
            ...smallBtnStyle,
            color: theme.error,
            border: `1px solid ${theme.error}44`,
          }}>
            Delete Connection
          </button>
        </div>
      </div>
    </div>
  );
}

const smallBtnStyle: React.CSSProperties = {
  background: 'none',
  border: `1px solid ${theme.border}`,
  color: theme.textMuted,
  borderRadius: 4,
  fontSize: 11,
  cursor: 'pointer',
  padding: '4px 10px',
};
