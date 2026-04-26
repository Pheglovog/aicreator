import { useEditorStore } from '../../stores/editor-store';
import { useInspectorStore } from '../../stores/inspector-store';
import { CodeTab } from './tabs/CodeTab';
import { SchemaTab } from './tabs/SchemaTab';
import { TestsTab } from './tabs/TestsTab';
import { IOTab } from './tabs/IOTab';
import { MetricsTab } from './tabs/MetricsTab';
import { ContextTab } from './tabs/ContextTab';
import { Panel } from '../common/Panel';
import { Badge } from '../common/Badge';
import { theme } from '../../theme';

const tabs = [
  { key: 'code' as const, label: 'Code' },
  { key: 'schema' as const, label: 'Schema' },
  { key: 'tests' as const, label: 'Tests' },
  { key: 'io' as const, label: 'IO' },
  { key: 'metrics' as const, label: 'Metrics' },
  { key: 'context' as const, label: 'Context' },
];

export function ModuleInspector() {
  const { nodes, selectedNodeId, selectNode } = useEditorStore();
  const { activeTab, setTab } = useInspectorStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  if (!selectedNode) return null;

  const moduleData = selectedNode.data;
  const layer = (moduleData as any).layer || 'domain';

  const layerConfig = (theme.layer as any)[layer];
  const layerAccent = layerConfig?.accent || theme.accent;

  return (
    <Panel
      title={moduleData.name}
      onClose={() => selectNode(null)}
    >
      {/* Subtitle row with layer badge */}
      <div style={{
        padding: '0 16px 8px',
        borderBottom: `1px solid ${theme.border}`,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <span style={{ fontSize: 11, color: theme.textSecondary, flex: 1 }}>
          {moduleData.description || 'No description'}
        </span>
        <Badge type="layer" value={layer} />
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex',
        borderBottom: `1px solid ${theme.border}`,
        overflowX: 'auto',
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setTab(tab.key)}
            style={{
              flex: 1,
              padding: '8px 4px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.key ? `2px solid ${layerAccent}` : '2px solid transparent',
              color: activeTab === tab.key ? layerAccent : theme.textSecondary,
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: activeTab === tab.key ? 600 : 400,
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {activeTab === 'code' && <CodeTab moduleData={moduleData} />}
        {activeTab === 'schema' && <SchemaTab moduleData={moduleData} />}
        {activeTab === 'tests' && <TestsTab moduleData={moduleData} />}
        {activeTab === 'io' && <IOTab moduleData={moduleData} />}
        {activeTab === 'metrics' && <MetricsTab moduleData={moduleData} />}
        {activeTab === 'context' && <ContextTab moduleData={moduleData} moduleId={selectedNodeId || ''} />}
      </div>

      {/* Language & Status Badge Footer */}
      <div style={{
        padding: '8px 16px',
        borderTop: `1px solid ${theme.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Badge type="language" value={moduleData.language} />
        <Badge type="status" value={moduleData.testStatus} />
      </div>
    </Panel>
  );
}
