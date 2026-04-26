import { create } from 'zustand';

interface InspectorState {
  activeTab: 'code' | 'schema' | 'tests' | 'io' | 'metrics' | 'context' | 'debug';
  isGenerating: boolean;
  generationStream: string;
  testResults: any[];
  setTab: (tab: InspectorState['activeTab']) => void;
  startGeneration: () => void;
  appendStream: (chunk: string) => void;
  endGeneration: () => void;
  setTestResults: (results: any[]) => void;
}

export const useInspectorStore = create<InspectorState>((set) => ({
  activeTab: 'code',
  isGenerating: false,
  generationStream: '',
  testResults: [],

  setTab: (tab) => set({ activeTab: tab }),
  startGeneration: () => set({ isGenerating: true, generationStream: '' }),
  appendStream: (chunk) => set((s) => ({ generationStream: s.generationStream + chunk })),
  endGeneration: () => set({ isGenerating: false }),
  setTestResults: (results) => set({ testResults: results }),
}));
