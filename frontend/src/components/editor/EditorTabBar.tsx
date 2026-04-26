import { theme } from '../../theme';

const LANG_COLORS: Record<string, string> = {
  go: '#00ADD8',
  typescript: '#3178C6',
  python: '#FFD43B',
};

interface Tab {
  moduleId: string;
  name: string;
  language: string;
  isDirty: boolean;
}

interface EditorTabBarProps {
  tabs: Tab[];
  activeTabId: string | null;
  onSelectTab: (moduleId: string) => void;
  onCloseTab: (moduleId: string) => void;
}

export function EditorTabBar({ tabs, activeTabId, onSelectTab, onCloseTab }: EditorTabBarProps) {
  if (tabs.length === 0) return null;

  return (
    <div style={{
      display: 'flex',
      height: 32,
      background: theme.bgCard,
      borderBottom: `1px solid ${theme.border}`,
      overflowX: 'auto',
      flexShrink: 0,
    }}>
      {tabs.map((tab) => {
        const isActive = tab.moduleId === activeTabId;
        const langColor = LANG_COLORS[tab.language] || theme.accent;
        return (
          <div
            key={tab.moduleId}
            onClick={() => onSelectTab(tab.moduleId)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '0 12px',
              cursor: 'pointer',
              background: isActive ? theme.bg : 'transparent',
              borderRight: `1px solid ${theme.border}`,
              borderBottom: isActive ? `2px solid ${langColor}` : '2px solid transparent',
              color: isActive ? theme.textPrimary : theme.textSecondary,
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              whiteSpace: 'nowrap',
              userSelect: 'none',
              minWidth: 0,
              flexShrink: 0,
            }}
          >
            <span style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: langColor,
              flexShrink: 0,
            }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {tab.name}
            </span>
            {tab.isDirty && (
              <span style={{ color: langColor, fontSize: 16, lineHeight: 1 }}>•</span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.moduleId);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: theme.textMuted,
                cursor: 'pointer',
                padding: '0 2px',
                fontSize: 14,
                lineHeight: 1,
                borderRadius: 2,
              }}
              title="Close tab"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
