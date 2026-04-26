import { useDebugStore } from '../../stores/debug-store';
import { theme } from '../../theme';

export function CallStackPanel() {
  const callStack = useDebugStore(s => s.callStack);
  const currentFrameId = useDebugStore(s => s.currentFrameId);
  const setCurrentFrame = useDebugStore(s => s.setCurrentFrame);

  if (callStack.length === 0) {
    return (
      <div style={{ color: theme.textMuted, fontSize: 11 }}>
        No call stack available.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {callStack.map((frame) => (
        <div
          key={frame.id}
          onClick={() => setCurrentFrame(frame.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 6px',
            borderRadius: 3,
            background: currentFrameId === frame.id ? '#3B82F622' : 'transparent',
            cursor: 'pointer',
            fontSize: 11,
          }}
        >
          {/* Current frame indicator */}
          <div style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: currentFrameId === frame.id ? '#F59E0B' : 'transparent',
          }} />

          {/* Function name */}
          <span style={{ color: '#DCDCAA', fontWeight: currentFrameId === frame.id ? 600 : 400 }}>
            {frame.name}
          </span>

          {/* File and line */}
          {frame.source && (
            <span style={{ color: theme.textMuted, fontSize: 10, marginLeft: 'auto' }}>
              {frame.source.name}:{frame.line}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
