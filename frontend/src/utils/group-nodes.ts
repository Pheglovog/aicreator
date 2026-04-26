import type { ModuleData } from '../stores/editor-store';
import { LAYERS } from '../stores/editor-store';
import type { Node } from '@xyflow/react';

export function groupNodesByLayer(nodes: Node<ModuleData>[]): Record<string, ModuleData[]> {
  const map: Record<string, ModuleData[]> = {};
  for (const layer of LAYERS) {
    map[layer] = [];
  }
  for (const node of nodes) {
    const data = node.data as ModuleData;
    const layer = data.layer || 'domain';
    if (!map[layer]) map[layer] = [];
    map[layer].push(data);
  }
  return map;
}
