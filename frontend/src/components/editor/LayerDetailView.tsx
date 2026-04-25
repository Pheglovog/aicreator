import { useCallback, useRef, useMemo, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeMouseHandler,
  type EdgeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ModuleNode } from './nodes/ModuleNode';
import { DataFlowEdge } from './edges/DataFlowEdge';
import { ConnectionErrorPanel } from './ConnectionErrorPanel';
import { useEditorStore, type ModuleData, type LayerViewport } from '../../stores/editor-store';
import { theme } from '../../theme';

const nodeTypes = { module: ModuleNode as any };
const edgeTypes = { dataFlow: DataFlowEdge as any };

export function LayerDetailView() {
  const layer = useEditorStore(s => s.focusedLayer)!;
  const nodes = useEditorStore(s => s.nodes);
  const edges = useEditorStore(s => s.edges);
  const autoLayoutLayer = useEditorStore(s => s.autoLayoutLayer);
  const exitView = useEditorStore(s => s.exitView);
  const enterModuleView = useEditorStore(s => s.enterModuleView);
  const selectNode = useEditorStore(s => s.selectNode);
  const onNodesChange = useEditorStore(s => s.onNodesChange);
  const openConnectionDialog = useEditorStore(s => s.openConnectionDialog);
  const quickAddModule = useEditorStore(s => s.quickAddModule);
  const saveLayerViewport = useEditorStore(s => s.saveLayerViewport);
  const getLayerViewport = useEditorStore(s => s.getLayerViewport);
  const flowInstance = useRef<any>(null);
  const [errorEdgeId, setErrorEdgeId] = useState<string | null>(null);

  const config = theme.layer[layer];

  const layerNodes = useMemo(
    () => nodes.filter(n => ((n.data as ModuleData).layer || 'domain') === layer),
    [nodes, layer],
  );

  const enrichedNodes = useMemo(() =>
    layerNodes.map(node => ({
      ...node,
      data: { ...node.data, onOutputHandleClick: openConnectionDialog } as any,
    })),
    [layerNodes, openConnectionDialog],
  );

  const layerEdges = useMemo(() => {
    const nodeIds = new Set(layerNodes.map(n => n.id));
    return edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
  }, [layerNodes, edges]);

  // Auto-layout on mount, then restore viewport
  useEffect(() => {
    if (layerNodes.length === 0) return;
    autoLayoutLayer(layer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Restore cached viewport after layout
  useEffect(() => {
    const cached = getLayerViewport(layer);
    if (cached && flowInstance.current) {
      flowInstance.current.setViewport(cached);
    }
  }, [layer, getLayerViewport]);

  // Save viewport on unmount
  useEffect(() => {
    return () => {
      if (flowInstance.current) {
        const vp = flowInstance.current.getViewport();
        saveLayerViewport(layer, vp as LayerViewport);
      }
    };
  }, [layer, saveLayerViewport]);

  const handleNodeClick = useCallback<NodeMouseHandler>(
    (_: React.MouseEvent, node: any) => selectNode(node.id),
    [selectNode],
  );

  const handleNodeDoubleClick = useCallback<NodeMouseHandler>(
    (_: React.MouseEvent, node: any) => enterModuleView(node.id),
    [enterModuleView],
  );

  const handleEdgeClick = useCallback<EdgeMouseHandler>(
    (_: React.MouseEvent, edge: any) => {
      const edgeData = layerEdges.find(e => e.id === edge.id)?.data as any;
      if (edgeData?._validationStatus === 'invalid') {
        setErrorEdgeId(edge.id);
      }
    },
    [layerEdges],
  );

  const handleFitView = useCallback(() => {
    flowInstance.current?.fitView({ padding: 0.2 });
  }, []);

  const handleAddModule = useCallback(async () => {
    if (!flowInstance.current) return;
    const vp = flowInstance.current.getViewport();
    const zoom = Math.max(0.1, vp.zoom);
    const wrapper = flowInstance.current.container?.getBoundingClientRect?.();
    if (!wrapper) return;
    const centerX = (-vp.x / zoom + wrapper.width / 2 / zoom);
    const centerY = (-vp.y / zoom + wrapper.height / 2 / zoom);
    await quickAddModule(centerX, centerY, layer);
  }, [layer, quickAddModule]);

  const count = layerNodes.length;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header bar */}
      <div style={{
        height: 40,
        background: theme.bgCard,
        borderBottom: `2px solid ${config.border}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        gap: 10,
        flexShrink: 0,
      }}>
        <button
          onClick={exitView}
          style={{
            background: 'none',
            border: `1px solid ${theme.border}`,
            color: theme.textSecondary,
            borderRadius: 4,
            fontSize: 12,
            cursor: 'pointer',
            padding: '3px 10px',
          }}
        >
          ← Back
        </button>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: config.accent,
        }} />
        <span style={{
          fontSize: 13, fontWeight: 700, color: config.accent,
          textTransform: 'uppercase', letterSpacing: 0.5,
        }}>
          {config.label}
        </span>
        <span style={{ fontSize: 11, color: theme.textMuted }}>({count} modules)</span>
        <div style={{ flex: 1 }} />
        <button onClick={handleFitView} style={hdrBtnStyle}>
          Fit View
        </button>
        <button onClick={() => autoLayoutLayer(layer)} style={hdrBtnStyle}>
          Auto Layout
        </button>
        <button onClick={handleAddModule} style={{
          ...hdrBtnStyle,
          border: `1px solid ${config.accent}`,
          color: config.accent,
          fontWeight: 600,
        }}>
          + Module
        </button>
      </div>

      {/* Full-screen canvas */}
      <div style={{ flex: 1, position: 'relative' }}>
        <ReactFlow
          nodes={enrichedNodes}
          edges={layerEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onNodeClick={handleNodeClick}
          onNodeDoubleClick={handleNodeDoubleClick}
          onEdgeClick={handleEdgeClick}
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
          <MiniMap style={{ background: theme.bgPanel }} nodeColor={() => config.accent + '44'} />
        </ReactFlow>

        {/* Connection error panel overlay */}
        {errorEdgeId && (
          <ConnectionErrorPanel edgeId={errorEdgeId} onClose={() => setErrorEdgeId(null)} />
        )}
      </div>
    </div>
  );
}

const hdrBtnStyle: React.CSSProperties = {
  background: 'none',
  border: `1px solid ${theme.border}`,
  color: theme.textMuted,
  borderRadius: 3,
  fontSize: 11,
  cursor: 'pointer',
  padding: '3px 10px',
  lineHeight: '20px',
};
