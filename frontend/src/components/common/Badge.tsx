import { memo } from 'react';
import { theme } from '../../theme';

const languageColors: Record<string, string> = {
  go: theme.language.go,
  typescript: theme.language.typescript,
  python: theme.language.python,
};

const layerAccent: Record<string, string> = {
  controller: theme.layer.controller.accent,
  usecase: theme.layer.usecase.accent,
  domain: theme.layer.domain.accent,
  infra: theme.layer.infra.accent,
};

const statusColors: Record<string, string> = {
  untested: '#666666',
  passing: theme.success,
  failing: theme.error,
  error: theme.warning,
};

interface BadgeProps {
  type: 'language' | 'layer' | 'status';
  value: string;
}

function BadgeComponent({ type, value }: BadgeProps) {
  let bg = 'transparent';
  let color = theme.textSecondary;
  let dot: string | null = null;

  if (type === 'language') {
    bg = (languageColors[value] || '#666') + '22';
    color = languageColors[value] || '#E5E5E5';
  } else if (type === 'layer') {
    bg = (layerAccent[value] || theme.accent) + '18';
    color = layerAccent[value] || theme.accent;
  } else if (type === 'status') {
    dot = statusColors[value] || '#666';
    color = dot;
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '2px 6px',
      borderRadius: 'var(--radius-sm)',
      fontSize: 10,
      fontWeight: 500,
      background: bg,
      color,
      lineHeight: 1.4,
      textTransform: type === 'layer' ? 'uppercase' : undefined,
      letterSpacing: type === 'layer' ? '0.5px' : undefined,
    }}>
      {dot && (
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: dot, flexShrink: 0 }} />
      )}
      {value}
    </span>
  );
}

export const Badge = memo(BadgeComponent);
