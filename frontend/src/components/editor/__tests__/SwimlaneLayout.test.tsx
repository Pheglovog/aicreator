import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NodeEditor } from '../NodeEditor';

// Mock ReactFlow
vi.mock('@xyflow/react', () => ({
  ReactFlow: ({ children, nodes }: any) => (
    <div data-testid="react-flow">
      <div data-testid="nodes-count">{nodes?.length ?? 0}</div>
      {children}
    </div>
  ),
  Background: () => <div data-testid="background" />,
  Controls: () => <div data-testid="controls" />,
  MiniMap: () => <div data-testid="minimap" />,
  useNodesState: () => [[], vi.fn()],
  useEdgesState: () => [[], vi.fn()],
}));

// Mock editor store
const mockStore = {
  nodes: [],
  edges: [],
  projectId: 'test-project',
  onNodesChange: vi.fn(),
  onEdgesChange: vi.fn(),
  addConnection: vi.fn(),
  selectNode: vi.fn(),
  autoLayout: vi.fn(),
};

vi.mock('../../../stores/editor-store', () => ({
  useEditorStore: () => mockStore,
  LAYERS: ['controller', 'usecase', 'domain', 'infra'],
  layerPriority: { controller: 1, usecase: 2, domain: 3, infra: 4 },
}));

vi.mock('../../../api/client', () => ({
  api: {
    createConnection: vi.fn(),
  },
}));

vi.mock('../../../theme', () => ({
  theme: {
    bg: '#0A0A0A',
    bgPanel: '#141414',
    bgCard: '#1A1A1A',
    border: '#2A2A2A',
    borderLight: '#333',
    accent: '#C5890F',
    accentGlow: '0 0 12px rgba(197,137,15,0.3)',
    textPrimary: '#E5E5E5',
    textSecondary: '#888888',
    textMuted: '#555555',
    layer: {
      controller: { bg: 'rgba(197,137,15,0.08)', label: 'Controller' },
      usecase: { bg: 'rgba(197,137,15,0.06)', label: 'Usecase' },
      domain: { bg: 'rgba(197,137,15,0.04)', label: 'Domain' },
      infra: { bg: 'rgba(197,137,15,0.02)', label: 'Infra' },
    },
  },
}));

describe('NodeEditor Swimlane Layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders ReactFlow container', () => {
    render(<NodeEditor />);
    expect(screen.getByTestId('react-flow')).toBeInTheDocument();
  });

  it('renders Auto Layout button', () => {
    render(<NodeEditor />);
    expect(screen.getByText('Auto Layout')).toBeInTheDocument();
  });

  it('renders all four layer swimlanes', () => {
    render(<NodeEditor />);
    expect(screen.getByText(/Controller/)).toBeInTheDocument();
    expect(screen.getByText(/Usecase/)).toBeInTheDocument();
    expect(screen.getByText(/Domain/)).toBeInTheDocument();
    expect(screen.getByText(/Infra/)).toBeInTheDocument();
  });

  it('shows module count per layer (0 when empty)', () => {
    mockStore.nodes = [];
    render(<NodeEditor />);
    const layerLabels = screen.getAllByText(/\(0\)/);
    expect(layerLabels.length).toBe(4);
  });

  it('counts modules per layer correctly', () => {
    mockStore.nodes = [
      { id: '1', data: { name: 'A', layer: 'controller' }, position: { x: 0, y: 0 } },
      { id: '2', data: { name: 'B', layer: 'controller' }, position: { x: 0, y: 0 } },
      { id: '3', data: { name: 'C', layer: 'domain' }, position: { x: 0, y: 0 } },
    ];
    render(<NodeEditor />);
    expect(screen.getByText(/Controller.*\(2\)/)).toBeInTheDocument();
    expect(screen.getByText(/Domain.*\(1\)/)).toBeInTheDocument();
    expect(screen.getByText(/Usecase.*\(0\)/)).toBeInTheDocument();
    expect(screen.getByText(/Infra.*\(0\)/)).toBeInTheDocument();
    mockStore.nodes = [];
  });

  it('calls autoLayout when Auto Layout button clicked', () => {
    render(<NodeEditor />);
    fireEvent.click(screen.getByText('Auto Layout'));
    expect(mockStore.autoLayout).toHaveBeenCalledOnce();
  });
});
