import { useState } from 'react';
import { useDebugStore } from '../../stores/debug-store';
import { theme } from '../../theme';

export function WatchPanel() {
  const watchExpressions = useDebugStore(s => s.watchExpressions);
  const addWatchExpression = useDebugStore(s => s.addWatchExpression);
  const removeWatchExpression = useDebugStore(s => s.removeWatchExpression);
  const [newExpr, setNewExpr] = useState('');

  const handleAdd = () => {
    const trimmed = newExpr.trim();
    if (trimmed) {
      addWatchExpression(trimmed);
      setNewExpr('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Add expression input */}
      <div style={{ display: 'flex', gap: 4 }}>
        <input
          value={newExpr}
          onChange={(e) => setNewExpr(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Expression to watch..."
          style={{
            flex: 1,
            background: '#0F172A',
            border: `1px solid ${theme.border}`,
            color: theme.textPrimary,
            fontSize: 11,
            padding: '4px 8px',
            borderRadius: 3,
            outline: 'none',
          }}
        />
        <button
          onClick={handleAdd}
          style={{
            background: theme.accent,
            border: 'none',
            color: '#fff',
            fontSize: 11,
            padding: '4px 8px',
            borderRadius: 3,
            cursor: 'pointer',
          }}
        >
          +
        </button>
      </div>

      {/* Watch expressions list */}
      {watchExpressions.length === 0 ? (
        <div style={{ color: theme.textMuted, fontSize: 11 }}>
          No watch expressions. Add one above.
        </div>
      ) : (
        watchExpressions.map((watch) => (
          <div
            key={watch.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 6px',
              borderRadius: 3,
              background: '#0F172A',
            }}
          >
            <span style={{ fontSize: 11, color: '#9CDCFE', flex: 1 }}>
              {watch.expression}
            </span>
            <span style={{
              fontSize: 11,
              color: watch.error ? '#EF4444' : '#B5CEA8',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 120,
            }}>
              {watch.error || watch.result || '—'}
            </span>
            <button
              onClick={() => removeWatchExpression(watch.id)}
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
        ))
      )}
    </div>
  );
}
