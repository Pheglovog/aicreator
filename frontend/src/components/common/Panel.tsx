import { memo, type ReactNode } from 'react';
import { theme } from '../../theme';

interface PanelProps {
  title?: string;
  onClose?: () => void;
  width?: number;
  children: ReactNode;
  style?: React.CSSProperties;
}

function PanelComponent({ title, onClose, width = 380, children, style }: PanelProps) {
  return (
    <div style={{
      width,
      background: theme.bgPanel,
      borderLeft: `1px solid ${theme.border}`,
      display: 'flex',
      flexDirection: 'column',
      color: theme.textPrimary,
      overflow: 'hidden',
      ...style,
    }}>
      {title && (
        <div style={{
          padding: '12px 16px',
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0,
        }}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{title}</h3>
          {onClose && (
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: theme.textSecondary,
                cursor: 'pointer',
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              x
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

export const Panel = memo(PanelComponent);
