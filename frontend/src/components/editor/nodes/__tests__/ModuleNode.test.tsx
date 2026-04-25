import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ModuleNode } from '../ModuleNode';
import type { ModuleData } from '../../../../stores/editor-store';

// Mock ReactFlow Handle component
vi.mock('@xyflow/react', () => ({
  Handle: ({ id, type, position, style }: any) => (
    <div data-testid={`handle-${type}-${id}`} data-position={position} style={style} />
  ),
  Position: { Left: 'left', Right: 'right' },
}));

function makeModuleData(overrides: Partial<ModuleData> = {}): ModuleData {
  return {
    id: 'test-module-1',
    name: 'Test Module',
    description: 'A test module',
    language: 'typescript',
    layer: 'domain',
    inputSchema: {},
    outputSchema: {},
    testStatus: 'untested',
    ...overrides,
  };
}

describe('ModuleNode', () => {
  it('renders module name', () => {
    const data = makeModuleData({ name: 'Data Processor' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('Data Processor')).toBeInTheDocument();
  });

  it('renders language badge', () => {
    const data = makeModuleData({ language: 'go' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('[GO]')).toBeInTheDocument();
  });

  it('renders TypeScript language badge', () => {
    const data = makeModuleData({ language: 'typescript' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('[TYPESCRIPT]')).toBeInTheDocument();
  });

  it('renders Python language badge', () => {
    const data = makeModuleData({ language: 'python' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('[PYTHON]')).toBeInTheDocument();
  });

  it('renders description when present', () => {
    const data = makeModuleData({ description: 'Transforms data' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('Transforms data')).toBeInTheDocument();
  });

  it('renders test status', () => {
    const data = makeModuleData({ testStatus: 'passing' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('passing')).toBeInTheDocument();
  });

  it('renders input handles from schema', () => {
    const data = makeModuleData({
      inputSchema: {
        userId: { type: 'string' },
        count: { type: 'integer' },
      },
    });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('userId')).toBeInTheDocument();
    expect(screen.getByText('count')).toBeInTheDocument();
  });

  it('renders output handles from schema', () => {
    const data = makeModuleData({
      outputSchema: {
        result: { type: 'object' },
        status: { type: 'string' },
      },
    });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('result')).toBeInTheDocument();
    expect(screen.getByText('status')).toBeInTheDocument();
  });

  it('shows selected border when selected', () => {
    const data = makeModuleData();
    const { container } = render(<ModuleNode data={data} selected={true} id="1" type="module" />);
    const node = container.firstChild as HTMLElement;
    expect(node.style.border).toContain('2px solid');
  });

  it('shows untested status by default', () => {
    const data = makeModuleData({ testStatus: 'untested' });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('untested')).toBeInTheDocument();
  });

  it('renders avg execution time when present', () => {
    const data = makeModuleData({ avgExecutionTime: 245 });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText(/avg: 245ms/)).toBeInTheDocument();
  });
});

describe('ModuleNode layer badge', () => {
  const layers: Array<ModuleData['layer']> = ['controller', 'usecase', 'domain', 'infra'];

  it.each(layers)('renders %s layer badge', (layer) => {
    const data = makeModuleData({ layer });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText(layer)).toBeInTheDocument();
  });

  it('defaults to domain when layer is undefined', () => {
    const data = makeModuleData({ layer: undefined as any });
    render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    expect(screen.getByText('domain')).toBeInTheDocument();
  });
});

describe('ModuleNode status colors', () => {
  it('renders passing status indicator', () => {
    const data = makeModuleData({ testStatus: 'passing' });
    const { container } = render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    const dot = container.querySelector('span[style*="border-radius: 50%"]') as HTMLElement;
    expect(dot).toBeTruthy();
    expect(dot.style.background).toBe('rgb(16, 185, 129)'); // #10B981
  });

  it('renders failing status indicator', () => {
    const data = makeModuleData({ testStatus: 'failing' });
    const { container } = render(<ModuleNode data={data} selected={false} id="1" type="module" />);
    const dot = container.querySelector('span[style*="border-radius: 50%"]') as HTMLElement;
    expect(dot).toBeTruthy();
    expect(dot.style.background).toBe('rgb(239, 68, 68)'); // #EF4444
  });
});
