// Dark-Orange theme for AICreator
export const theme = {
  bg: '#0A0A0A',
  bgPanel: '#141414',
  bgCard: '#1A1A1A',
  bgInput: '#1A1A1A',
  border: '#2A2A2A',
  borderLight: '#333333',
  accent: '#C5890F',
  accentHover: '#D99A1E',
  accentDim: 'rgba(197, 137, 15, 0.15)',
  accentGlow: '0 0 8px rgba(197, 137, 15, 0.3)',
  textPrimary: '#E5E5E5',
  textSecondary: '#888888',
  textMuted: '#666666',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  language: {
    go: '#00ADD8',
    typescript: '#3178C6',
    python: '#FFD43B',
  },
  layer: {
    controller: { bg: 'rgba(59, 130, 246, 0.08)', border: 'rgba(59, 130, 246, 0.25)', accent: '#3B82F6', label: 'controller层', priority: 1 },
    usecase: { bg: 'rgba(168, 85, 247, 0.08)', border: 'rgba(168, 85, 247, 0.25)', accent: '#A855F7', label: 'usecase层', priority: 2 },
    domain: { bg: 'rgba(34, 197, 94, 0.08)', border: 'rgba(34, 197, 94, 0.25)', accent: '#22C55E', label: 'domain层', priority: 3 },
    infra: { bg: 'rgba(251, 146, 60, 0.08)', border: 'rgba(251, 146, 60, 0.25)', accent: '#FB923C', label: 'infra层', priority: 4 },
  },
} as const;

export type LayerName = keyof typeof theme.layer;
export const LAYER_COLORS = {
  controller: { bg: 'var(--layer-controller-bg)', border: 'var(--layer-controller-border)', accent: 'var(--layer-controller-accent)' },
  usecase: { bg: 'var(--layer-usecase-bg)', border: 'var(--layer-usecase-border)', accent: 'var(--layer-usecase-accent)' },
  domain: { bg: 'var(--layer-domain-bg)', border: 'var(--layer-domain-border)', accent: 'var(--layer-domain-accent)' },
  infra: { bg: 'var(--layer-infra-bg)', border: 'var(--layer-infra-border)', accent: 'var(--layer-infra-accent)' },
} as const;
