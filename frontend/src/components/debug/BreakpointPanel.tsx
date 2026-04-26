import { useDebugStore } from '../../stores/debug-store';
import { theme } from '../../theme';

interface Props {
  moduleId: string;
}

export function BreakpointPanel({ moduleId }: Props) {
  const breakpoints = useDebugStore(s => s.breakpoints[moduleId] || []);
  const removeBreakpoint = useDebugStore(s => s.removeBreakpoint);
  const toggleBreakpoint = useDebugStore(s => s.toggleBreakpoint);

  if (breakpoints.length === 0) {
    return (
      <div style={{ color: theme.textMuted, fontSize: 11 }}>
        No breakpoints set. Click on the gutter in the editor to set breakpoints.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {breakpoints.map((bp) => (
        <div
          key={bp.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 6px',
            borderRadius: 3,
            background: bp.enabled ? '#1E293B' : 'transparent',
            opacity: bp.enabled ? 1 : 0.5,
          }}
        >
          {/* Toggle */}
          <input
            type="checkbox"
            checked={bp.enabled}
            onChange={() => toggleBreakpoint(moduleId, bp.line)}
            style={{ cursor: 'pointer' }}
          />

          {/* Breakpoint dot */}
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: bp.enabled ? '#EF4444' : '#64748B',
          }} />

          {/* Line info */}
          <span style={{ fontSize: 11, color: theme.textPrimary, flex: 1 }}>
            Line {bp.line}
          </span>

          {/* Condition badge */}
          {bp.condition && (
            <span style={{ fontSize: 9, color: '#F59E0B', background: '#F59E0B22', padding: '1px 4px', borderRadius: 2 }}>
              cond
            </span>
          )}

          {/* Remove button */}
          <button
            onClick={() => removeBreakpoint(moduleId, bp.line)}
            style={{
              background: 'none',
              border: 'none',
              color: theme.textMuted,
              cursor: 'pointer',
              fontSize: 12,
              padding: '0 2px',
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
