import { useCallback, useRef, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ModuleNode } from './nodes/ModuleNode';
import { useEditorStore, type LayerName, type ModuleData } from '../../stores/editor-store';
import { api } from '../../api/client';
import { theme } from '../../theme';

const nodeTypes = { module: ModuleNode as any };

interface LayerPanelProps {
  layer: LayerName;
}

export function LayerPanel({ layer }: LayerPanelProps) {
  const nodes = useEditorStore(s => s.nodes);
  const edges = useEditorStore(s => s.edges);
  const projectId = useEditorStore(s => s.projectId);
  const onNodesChange = useEditorStore(s => s.onNodesChange);
  const selectNode = useEditorStore(s => s.selectNode);
  const addModule = useEditorStore(s => s.addModule);
  const openConnectionDialog = useEditorStore(s => s.openConnectionDialog);
  const enterLayerView = useEditorStore(s => s.enterLayerView);
  const enterModuleView = useEditorStore(s => s.enterModuleView);
  const flowInstance = useRef<any>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const config = theme.layer[layer];

  const layerNodes = useMemo(
    () => nodes.filter(n => ((n.data as ModuleData).layer || 'domain') === layer),
    [nodes, layer],
  );

  // Enrich nodes with cross-layer connection info
  const enrichedNodes = useMemo(() => {
    const incomingLayers: Record<string, Set<string>> = {};
    const outgoingLayers: Record<string, Set<string>> = {};

    for (const node of layerNodes) {
      incomingLayers[node.id] = new Set();
      outgoingLayers[node.id] = new Set();
    }

    for (const edge of edges) {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      if (!sourceNode || !targetNode) continue;

      const sourceLayer = ((sourceNode.data as ModuleData).layer || 'domain') as LayerName;
      const targetLayer = ((targetNode.data as ModuleData).layer || 'domain') as LayerName;

      if (outgoingLayers[edge.source]) {
        outgoingLayers[edge.source].add(targetLayer);
      }
      if (incomingLayers[edge.target]) {
        incomingLayers[edge.target].add(sourceLayer);
      }
    }

    return layerNodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        _incomingLayers: Array.from(incomingLayers[node.id] || []),
        _outgoingLayers: Array.from(outgoingLayers[node.id] || []),
        onOutputHandleClick: openConnectionDialog,
      } as any,
    }));
  }, [layerNodes, edges, nodes]);

  const handleNodeClick = useCallback<NodeMouseHandler>(
    (_: React.MouseEvent, node: any) => selectNode(node.id),
    [selectNode],
  );

  const handleNodeDoubleClick = useCallback<NodeMouseHandler>(
    (_: React.MouseEvent, node: any) => enterModuleView(node.id),
    [enterModuleView],
  );

  const handleQuickAdd = useCallback(async () => {
    if (!projectId || !flowInstance.current || !wrapperRef.current) return;
    const vp = flowInstance.current.getViewport();
    const zoom = Math.max(0.1, vp.zoom);
    const w = wrapperRef.current.clientWidth;
    const h = wrapperRef.current.clientHeight;
    const centerX = (-vp.x / zoom + w / 2 / zoom);
    const centerY = (-vp.y / zoom + h / 2 / zoom);

    const mod = await api.createModule(projectId, {
      name: `${layer}-${Date.now().toString(36)}`,
      language: 'go',
      layer,
      inputSchema: {},
      outputSchema: {},
      positionX: Math.max(0, centerX - 60),
      positionY: Math.max(0, centerY - 40),
    });
    addModule(mod);
    selectNode(mod.id);
  }, [projectId, layer, addModule, selectNode]);

  const handleFitView = useCallback(() => {
    flowInstance.current?.fitView({ padding: 0.2 });
  }, []);

  const count = layerNodes.length;

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      borderTop: `2px solid ${config.border}`,
      overflow: 'hidden',
      minHeight: 0,
    }}>
      {/* Layer header - clickable to enter layer view */}
      <div
        onClick={() => enterLayerView(layer)}
        style={{
          height: 30,
          background: theme.bgCard,
          borderBottom: `1px solid ${config.border}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: 8,
          flexShrink: 0,
          cursor: 'pointer',
        }}
      >
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: config.accent, flexShrink: 0,
        }} />
        <span style={{
          fontSize: 11, fontWeight: 600, color: config.accent,
          textTransform: 'uppercase', letterSpacing: 0.5,
        }}>
          {config.label}
        </span>
        <span style={{ fontSize: 10, color: theme.textMuted }}>({count})</span>
        <div style={{ flex: 1 }} />
        <button onClick={handleFitView} style={headerBtnStyle}>
          Fit
        </button>
        <button
          onClick={handleQuickAdd}
          style={{
            ...headerBtnStyle,
            border: `1px solid ${config.border}`,
            color: config.accent,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = config.accent + '22'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
        >
          + Module
        </button>
      </div>

      {/* Canvas */}
      <div ref={wrapperRef} style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <ReactFlow
          nodes={enrichedNodes}
          edges={[]}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeClick={handleNodeClick}
          onNodeDoubleClick={handleNodeDoubleClick}
          onInit={instance => { flowInstance.current = instance; }}
          fitView
          style={{ background: config.bg }}
          proOptions={{ hideAttribution: true }}
          minZoom={0.1}
          maxZoom={4}
        >
          <Background color={theme.border} gap={20} />
          <Controls
            position="bottom-left"
            showInteractive={false}
            style={{
              background: theme.bgPanel,
              border: `1px solid ${theme.border}`,
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

const headerBtnStyle: React.CSSProperties = {
  background: 'none',
  border: `1px solid ${theme.border}`,
  color: theme.textMuted,
  borderRadius: 3,
  fontSize: 10,
  cursor: 'pointer',
  padding: '1px 8px',
  lineHeight: '18px',
};
