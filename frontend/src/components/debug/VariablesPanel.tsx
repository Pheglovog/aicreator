import { useState } from 'react';
import { useDebugStore, type Variable } from '../../stores/debug-store';
import { theme } from '../../theme';

export function VariablesPanel() {
  const scopes = useDebugStore(s => s.scopes);

  if (scopes.length === 0) {
    return (
      <div style={{ color: theme.textMuted, fontSize: 11 }}>
        No variables. Start a debug session and pause at a breakpoint to see variables.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {scopes.map((scope, i) => (
        <div key={i}>
          <div style={{
            fontSize: 10,
            fontWeight: 600,
            color: theme.textMuted,
            textTransform: 'uppercase',
            marginBottom: 4,
            letterSpacing: 0.5,
          }}>
            {scope.name}
          </div>
          <div style={{ paddingLeft: 8 }}>
            {scope.variables.map((v, vi) => (
              <VariableRow key={vi} variable={v} depth={0} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function VariableRow({ variable, depth }: { variable: Variable; depth: number }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = variable.variablesReference > 0;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '2px 0',
          fontSize: 11,
          cursor: hasChildren ? 'pointer' : 'default',
          paddingLeft: depth * 12,
        }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {/* Expand arrow */}
        <span style={{
          width: 10,
          fontSize: 8,
          color: theme.textMuted,
          visibility: hasChildren ? 'visible' : 'hidden',
        }}>
          {expanded ? '▼' : '▶'}
        </span>

        {/* Name */}
        <span style={{ color: '#9CDCFE' }}>{variable.name}</span>

        {/* Separator */}
        <span style={{ color: theme.textMuted }}> = </span>

        {/* Value */}
        <span style={{
          color: getTypeColor(variable.type),
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {variable.value}
        </span>
      </div>

      {/* Expanded children (placeholder - would need to fetch from DAP) */}
      {expanded && hasChildren && (
        <div style={{ paddingLeft: 4 }}>
          <span style={{ fontSize: 10, color: theme.textMuted }}>Loading...</span>
        </div>
      )}
    </div>
  );
}

function getTypeColor(type: string): string {
  if (type === 'number' || type === 'int' || type === 'float') return '#B5CEA8';
  if (type === 'string') return '#CE9178';
  if (type === 'boolean' || type === 'bool') return '#569CD6';
  if (type === 'null' || type === 'nil') return '#64748B';
  return '#DCDCAA';
}
