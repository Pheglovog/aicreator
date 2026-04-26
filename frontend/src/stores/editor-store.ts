import { create } from 'zustand';
import type { Node, Edge } from '@xyflow/react';
import dagre from 'dagre';
import { api } from '../api/client';
import { validateConnection } from '../utils/connection-validation';

export type ModuleData = {
  [key: string]: unknown;
  id: string;
  name: string;
  description: string;
  language: 'go' | 'typescript' | 'python';
  layer: 'controller' | 'usecase' | 'domain' | 'infra';
  inputSchema: Record<string, any>;
  outputSchema: Record<string, any>;
  implementationCode?: string;
  generationContext?: any;
  testStatus: 'untested' | 'passing' | 'failing' | 'error';
  avgExecutionTime?: number;
};

export const LAYERS = ['controller', 'usecase', 'domain', 'infra'] as const;
export type LayerName = typeof LAYERS[number];

export const layerPriority: Record<LayerName, number> = {
  controller: 1,
  usecase: 2,
  domain: 3,
  infra: 4,
};

export type ViewMode = 'overview' | 'layer' | 'module' | 'code';

export type LayerViewport = { x: number; y: number; zoom: number };

interface EditorState {
  nodes: Node<ModuleData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  isHeatMapActive: boolean;
  projectId: string | null;
  collapsedLayers: Record<LayerName, boolean>;
  viewMode: ViewMode;
  focusedLayer: LayerName | null;
  focusedModuleId: string | null;
  previousViewMode: ViewMode;
  navigationStack: ViewMode[];
  layerViewports: Partial<Record<LayerName, LayerViewport>>;
  connectionDialogSource: string | null;
  error: string | null;

  // Multi-tab editor state
  openTabs: string[];
  activeTab: string | null;
  dirtyTabs: Set<string>;

  // Track which layers have been auto-laid out
  layerLayoutDone: Set<string>;

  openConnectionDialog: (sourceModuleId: string) => void;
  closeConnectionDialog: () => void;
  openTab: (moduleId: string) => void;
  closeTab: (moduleId: string) => void;
  setActiveTab: (moduleId: string | null) => void;
  markTabDirty: (moduleId: string, dirty: boolean) => void;

  loadProject: (projectId: string) => Promise<void>;
  addModule: (module: any) => void;
  updateNodePosition: (nodeId: string, x: number, y: number) => void;
  addConnection: (edge: Edge) => void;
  removeConnection: (edgeId: string) => Promise<void>;
  selectNode: (nodeId: string | null) => void;
  toggleHeatMap: () => void;
  toggleLayerCollapse: (layer: LayerName) => void;
  autoLayout: () => void;
  autoLayoutLayer: (layer: LayerName) => void;
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  enterLayerView: (layer: LayerName) => void;
  enterModuleView: (moduleId: string) => void;
  enterCodeView: (moduleId: string) => void;
  exitView: () => void;
  saveLayerViewport: (layer: LayerName, viewport: LayerViewport) => void;
  getLayerViewport: (layer: LayerName) => LayerViewport | undefined;
  quickAddModule: (x: number, y: number, layer?: LayerName, name?: string) => Promise<void>;
  deleteModule: (moduleId: string) => Promise<void>;
  clearError: () => void;
  resetState: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isHeatMapActive: false,
  projectId: null,
  collapsedLayers: { controller: false, usecase: false, domain: false, infra: false },
  viewMode: 'overview' as ViewMode,
  focusedLayer: null,
  focusedModuleId: null,
  previousViewMode: 'overview' as ViewMode,
  navigationStack: [] as ViewMode[],
  layerViewports: {},
  connectionDialogSource: null,
  error: null,
  layerLayoutDone: new Set<string>(),

  openTabs: [],
  activeTab: null,
  dirtyTabs: new Set<string>(),

  openTab: (moduleId: string) => {
    set((s) => {
      if (s.openTabs.includes(moduleId)) {
        return { activeTab: moduleId, focusedModuleId: moduleId };
      }
      // LRU: max 10 tabs, remove oldest if exceeded
      const newTabs = [...s.openTabs, moduleId];
      if (newTabs.length > 10) {
        newTabs.shift();
      }
      return { openTabs: newTabs, activeTab: moduleId, focusedModuleId: moduleId };
    });
  },

  closeTab: (moduleId: string) => {
    set((s) => {
      const idx = s.openTabs.indexOf(moduleId);
      const newTabs = s.openTabs.filter((id) => id !== moduleId);
      const newDirty = new Set(s.dirtyTabs);
      newDirty.delete(moduleId);
      // If closing active tab, switch to adjacent
      let newActive = s.activeTab;
      if (s.activeTab === moduleId) {
        if (newTabs.length === 0) {
          newActive = null;
        } else {
          const adjIdx = Math.min(idx, newTabs.length - 1);
          newActive = newTabs[adjIdx];
        }
      }
      return { openTabs: newTabs, activeTab: newActive, dirtyTabs: newDirty, focusedModuleId: newActive };
    });
  },

  setActiveTab: (moduleId: string | null) => {
    set({ activeTab: moduleId, focusedModuleId: moduleId });
  },

  markTabDirty: (moduleId: string, dirty: boolean) => {
    set((s) => {
      const newDirty = new Set(s.dirtyTabs);
      if (dirty) newDirty.add(moduleId);
      else newDirty.delete(moduleId);
      return { dirtyTabs: newDirty };
    });
  },

  loadProject: async (projectId: string) => {
    try {
      const [modules, connections] = await Promise.all([
        api.listModules(projectId),
        api.listConnections(projectId),
      ]);

      const nodes: Node<ModuleData>[] = (modules || []).map((m: any) => ({
        id: m.id,
        type: 'module',
        position: { x: m.positionX, y: m.positionY },
        data: {
          id: m.id,
          name: m.name,
          description: m.description,
          language: m.language,
          layer: m.layer || 'domain',
          inputSchema: m.inputSchema || {},
          outputSchema: m.outputSchema || {},
          implementationCode: m.implementationCode || '',
          generationContext: m.generationContext || null,
          testStatus: m.testStatus,
        },
      }));

      const edges: Edge[] = (connections || []).map((c: any) => {
        const srcNode = nodes.find(n => n.id === c.sourceModuleId);
        const tgtNode = nodes.find(n => n.id === c.targetModuleId);
        let validationData: Record<string, any> = {};
        if (srcNode && tgtNode) {
          const result = validateConnection(
            (srcNode.data as ModuleData).outputSchema || {},
            (tgtNode.data as ModuleData).inputSchema || {},
          );
          validationData = {
            _validationStatus: result.valid ? 'valid' : 'invalid',
            _validationErrors: result.errors,
          };
        }
        return {
          id: c.id,
          source: c.sourceModuleId,
          target: c.targetModuleId,
          sourceHandle: c.sourceOutputKey || undefined,
          targetHandle: c.targetInputKey || undefined,
          type: 'dataFlow',
          data: validationData,
        };
      });

      set({ nodes, edges, projectId, error: null });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      set({ error: msg });
    }
  },

  addModule: (module: any) => {
    const node: Node<ModuleData> = {
      id: module.id,
      type: 'module',
      position: { x: module.positionX, y: module.positionY },
      data: {
        id: module.id,
        name: module.name,
        description: module.description,
        language: module.language,
        layer: module.layer || 'domain',
        inputSchema: module.inputSchema || {},
        outputSchema: module.outputSchema || {},
        testStatus: module.testStatus,
      },
    };
    set((s) => ({ nodes: [...s.nodes, node] }));
  },

  updateNodePosition: (nodeId, x, y) => {
    api.updateModule(nodeId, { positionX: x, positionY: y }).catch(() => {});
  },

  addConnection: (edge: Edge) => {
    set((s) => {
      const sourceNode = s.nodes.find(n => n.id === edge.source);
      const targetNode = s.nodes.find(n => n.id === edge.target);
      let validationData: Record<string, any> = {};
      if (sourceNode && targetNode) {
        const srcData = sourceNode.data as ModuleData;
        const tgtData = targetNode.data as ModuleData;
        const result = validateConnection(
          srcData.outputSchema || {},
          tgtData.inputSchema || {},
        );
        validationData = {
          _validationStatus: result.valid ? 'valid' : 'invalid',
          _validationErrors: result.errors,
        };
      }
      const enrichedEdge = { ...edge, data: { ...edge.data, ...validationData } };
      return { edges: [...s.edges, enrichedEdge] };
    });
  },

  removeConnection: async (edgeId: string) => {
    await api.deleteConnection(edgeId);
    set((s) => ({ edges: s.edges.filter((e) => e.id !== edgeId) }));
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  toggleHeatMap: () => set((s) => ({ isHeatMapActive: !s.isHeatMapActive })),
  toggleLayerCollapse: (layer) =>
    set((s) => ({ collapsedLayers: { ...s.collapsedLayers, [layer]: !s.collapsedLayers[layer] } })),

  enterLayerView: (layer) => set((s) => ({
    viewMode: 'layer' as ViewMode,
    focusedLayer: layer,
    previousViewMode: s.viewMode,
    navigationStack: [...s.navigationStack, s.viewMode],
  })),

  enterModuleView: (moduleId) => set((s) => ({
    viewMode: 'module' as ViewMode,
    focusedModuleId: moduleId,
    previousViewMode: s.viewMode,
    navigationStack: [...s.navigationStack, s.viewMode],
  })),

  enterCodeView: (moduleId) => set((s) => ({
    viewMode: 'code' as ViewMode,
    focusedModuleId: moduleId,
    previousViewMode: s.viewMode,
    navigationStack: [...s.navigationStack, s.viewMode],
    openTabs: s.openTabs.includes(moduleId) ? s.openTabs : [...s.openTabs, moduleId],
    activeTab: moduleId,
  })),

  exitView: () => set((s) => {
    const stack = [...s.navigationStack];
    const prevMode = stack.pop() || 'overview';
    return {
      viewMode: prevMode,
      focusedModuleId: prevMode === 'module' ? s.focusedModuleId : null,
      focusedLayer: prevMode === 'layer' || prevMode === 'module' ? s.focusedLayer : null,
      navigationStack: stack,
    };
  }),

  saveLayerViewport: (layer, viewport) => set((s) => ({
    layerViewports: { ...s.layerViewports, [layer]: viewport },
  })),

  getLayerViewport: (layer) => get().layerViewports[layer],

  openConnectionDialog: (sourceModuleId: string) => set({ connectionDialogSource: sourceModuleId }),
  closeConnectionDialog: () => set({ connectionDialogSource: null }),
  quickAddModule: async (x: number, y: number, layer?: LayerName, name?: string) => {
    const pid = get().projectId;
    if (!pid) return;
    const module = await api.createModule(pid, {
      name: name || `module-${Date.now().toString(36)}`,
      language: 'go',
      layer: layer || 'domain',
      inputSchema: {},
      outputSchema: {},
      positionX: x,
      positionY: y,
    });
    const node: Node<ModuleData> = {
      id: module.id,
      type: 'module',
      position: { x: module.positionX, y: module.positionY },
      data: {
        id: module.id,
        name: module.name,
        description: '',
        language: module.language,
        layer: module.layer || 'domain',
        inputSchema: {},
        outputSchema: {},
        testStatus: 'untested',
      },
    };
    set((s) => ({ nodes: [...s.nodes, node], selectedNodeId: module.id }));
  },

  autoLayout: () => {
    set((s) => {
      if (s.nodes.length === 0) return s;

      const g = new dagre.graphlib.Graph();
      g.setDefaultEdgeLabel(() => ({}));
      g.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 120 });

      for (const node of s.nodes) {
        g.setNode(node.id, { width: 120, height: 80 });
      }
      for (const edge of s.edges) {
        g.setEdge(edge.source, edge.target);
      }

      dagre.layout(g);

      const layoutedNodes = s.nodes.map((node) => {
        const pos = g.node(node.id);
        if (!pos) return node;
        const newX = pos.x - 60; // center offset
        const newY = pos.y - 40;
        // Sync to backend
        api.updateModule(node.id, { positionX: newX, positionY: newY });
        return { ...node, position: { x: newX, y: newY } };
      });

      return { nodes: layoutedNodes };
    });
  },

  autoLayoutLayer: (layer) => {
    set((s) => {
      const layerNodes = s.nodes.filter(n => ((n.data as ModuleData).layer || 'domain') === layer);
      if (layerNodes.length === 0) return s;

      const layerEdges = s.edges.filter(e =>
        layerNodes.some(n => n.id === e.source) && layerNodes.some(n => n.id === e.target)
      );

      const g = new dagre.graphlib.Graph();
      g.setDefaultEdgeLabel(() => ({}));
      g.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 120 });

      for (const node of layerNodes) {
        g.setNode(node.id, { width: 140, height: 100 });
      }
      for (const edge of layerEdges) {
        g.setEdge(edge.source, edge.target);
      }

      dagre.layout(g);

      const layoutedNodes = s.nodes.map((node) => {
        if (((node.data as ModuleData).layer || 'domain') !== layer) return node;
        const pos = g.node(node.id);
        if (!pos) return node;
        const newX = pos.x - 70;
        const newY = pos.y - 50;
        api.updateModule(node.id, { positionX: newX, positionY: newY });
        return { ...node, position: { x: newX, y: newY } };
      });

      return { nodes: layoutedNodes };
    });
  },
  onNodesChange: (changes) => set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as any })),
  onEdgesChange: (changes) => set((s) => ({ edges: applyEdgeChanges(changes, s.edges) as any })),

  deleteModule: async (moduleId: string) => {
    await api.deleteModule(moduleId);
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== moduleId),
      edges: s.edges.filter((e) => e.source !== moduleId && e.target !== moduleId),
      selectedNodeId: s.selectedNodeId === moduleId ? null : s.selectedNodeId,
      openTabs: s.openTabs.filter((id) => id !== moduleId),
      activeTab: s.activeTab === moduleId ? (s.openTabs.filter((id) => id !== moduleId)[0] || null) : s.activeTab,
      focusedModuleId: s.focusedModuleId === moduleId ? null : s.focusedModuleId,
    }));
  },

  clearError: () => set({ error: null }),
  resetState: () => set({
    nodes: [],
    edges: [],
    selectedNodeId: null,
    projectId: null,
    viewMode: 'overview',
    focusedLayer: null,
    focusedModuleId: null,
    previousViewMode: 'overview',
    navigationStack: [],
    openTabs: [],
    activeTab: null,
    dirtyTabs: new Set<string>(),
    error: null,
    layerLayoutDone: new Set<string>(),
  }),
}));

function applyNodeChanges(changes: any, nodes: Node<ModuleData>[]): Node<ModuleData>[] {
  const changeMap = new Map<string, any[]>();
  for (const c of changes) {
    if (!changeMap.has(c.id)) changeMap.set(c.id, []);
    changeMap.get(c.id)!.push(c);
  }

  return nodes.map(node => {
    const nodeChanges = changeMap.get(node.id);
    if (!nodeChanges) return node;

    let updated = node;
    for (const change of nodeChanges) {
      switch (change.type) {
        case 'position':
          updated = { ...updated, position: change.position };
          break;
        case 'select':
          updated = { ...updated, selected: change.selected };
          break;
        case 'dimensions':
          updated = { ...updated, measured: { width: change.dimensions?.width, height: change.dimensions?.height } };
          break;
      }
    }
    return updated;
  });
}

function applyEdgeChanges(changes: any, edges: Edge[]): Edge[] {
  return edges.filter((edge: Edge) => {
    const remove = changes.find((c: any) => c.id === edge.id && c.type === 'remove');
    return !remove;
  });
}
