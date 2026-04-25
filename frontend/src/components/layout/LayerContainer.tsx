import { memo, type ReactNode } from 'react';
import { theme } from '../../theme';
import type { LayerName } from '../../theme';

interface LayerContainerProps {
  layer: LayerName;
  label: string;
  count: number;
  collapsed: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function LayerContainerComponent({ layer, label, count, collapsed, onToggle, children }: LayerContainerProps) {
  const config = theme.layer[layer];

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: collapsed ? 0 : 200,
      background: config.bg,
      borderTop: `1px solid ${config.border}`,
      overflow: 'hidden',
      transition: 'height 0.2s ease',
    }}>
      {/* Layer Label */}
      <div
        onClick={onToggle}
        style={{
          position: 'absolute',
          left: 8,
          top: 6,
          zIndex: 10,
          fontSize: 11,
          fontWeight: 600,
          color: config.accent,
          textTransform: 'uppercase',
          letterSpacing: 1,
          cursor: 'pointer',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <span style={{ fontSize: 9 }}>{collapsed ? '+' : '-'}</span>
        <span>{label}</span>
        <span style={{ opacity: 0.6 }}>({count})</span>
      </div>

      {!collapsed && children}
    </div>
  );
}

export const LayerContainer = memo(LayerContainerComponent);
