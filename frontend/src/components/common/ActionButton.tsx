import { memo, type ButtonHTMLAttributes } from 'react';
import { theme } from '../../theme';

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'outline' | 'primary';
}

function ActionButtonComponent({ variant = 'outline', disabled, style, ...props }: ActionButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <button
      disabled={disabled}
      style={{
        background: isPrimary ? theme.accent : theme.bgCard,
        border: `1px solid ${isPrimary ? theme.accent : theme.border}`,
        color: isPrimary ? '#000' : theme.textPrimary,
        borderRadius: 'var(--radius-sm)',
        padding: '4px 10px',
        fontSize: 11,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        fontWeight: isPrimary ? 600 : 400,
        transition: 'background 0.15s',
        ...style,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = isPrimary ? theme.accentHover : '#222'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = isPrimary ? theme.accent : theme.bgCard; }}
      {...props}
    />
  );
}

export const ActionButton = memo(ActionButtonComponent);
