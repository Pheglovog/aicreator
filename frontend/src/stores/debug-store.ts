import { create } from 'zustand';

export interface Breakpoint {
  id: string;
  line: number;
  column?: number;
  condition?: string;
  hitCount?: number;
  enabled: boolean;
}

export interface Variable {
  name: string;
  value: string;
  type: string;
  variablesReference: number;
  evaluateName?: string;
}

export interface StackFrame {
  id: number;
  name: string;
  source?: { name: string; path: string };
  line: number;
  column: number;
}

export interface WatchExpression {
  id: string;
  expression: string;
  result?: string;
  error?: string;
}

export type DebugExecutionState = 'idle' | 'running' | 'paused' | 'stopped';

interface DebugState {
  // Session
  sessionId: string | null;
  executionState: DebugExecutionState;

  // Breakpoints
  breakpoints: Record<string, Breakpoint[]>; // moduleId → breakpoints

  // Variables
  scopes: { name: string; variablesReference: number; variables: Variable[] }[];

  // Call stack
  callStack: StackFrame[];
  currentFrameId: number | null;

  // Watch
  watchExpressions: WatchExpression[];

  // Current execution line
  currentLine: number | null;
  currentFile: string | null;

  // Actions
  setSessionId: (id: string | null) => void;
  setExecutionState: (state: DebugExecutionState) => void;
  toggleBreakpoint: (moduleId: string, line: number) => void;
  setBreakpointCondition: (moduleId: string, line: number, condition: string) => void;
  removeBreakpoint: (moduleId: string, line: number) => void;
  clearBreakpoints: (moduleId: string) => void;
  setScopes: (scopes: { name: string; variablesReference: number; variables: Variable[] }[]) => void;
  setCallStack: (frames: StackFrame[]) => void;
  setCurrentFrame: (id: number | null) => void;
  addWatchExpression: (expression: string) => void;
  removeWatchExpression: (id: string) => void;
  updateWatchResult: (id: string, result: string, error?: string) => void;
  setCurrentLine: (line: number | null, file: string | null) => void;
  reset: () => void;
}

export const useDebugStore = create<DebugState>((set) => ({
  sessionId: null,
  executionState: 'idle',
  breakpoints: {},
  scopes: [],
  callStack: [],
  currentFrameId: null,
  watchExpressions: [],
  currentLine: null,
  currentFile: null,

  setSessionId: (id) => set({ sessionId: id }),
  setExecutionState: (state) => set({ executionState: state }),

  toggleBreakpoint: (moduleId, line) => set((s) => {
    const existing = s.breakpoints[moduleId] || [];
    const idx = existing.findIndex(b => b.line === line);
    if (idx >= 0) {
      const updated = existing.filter(b => b.line !== line);
      return { breakpoints: { ...s.breakpoints, [moduleId]: updated } };
    }
    const bp: Breakpoint = {
      id: `bp-${moduleId}-${line}`,
      line,
      enabled: true,
    };
    return { breakpoints: { ...s.breakpoints, [moduleId]: [...existing, bp] } };
  }),

  setBreakpointCondition: (moduleId, line, condition) => set((s) => {
    const existing = s.breakpoints[moduleId] || [];
    return {
      breakpoints: {
        ...s.breakpoints,
        [moduleId]: existing.map(b => b.line === line ? { ...b, condition } : b),
      },
    };
  }),

  removeBreakpoint: (moduleId, line) => set((s) => ({
    breakpoints: {
      ...s.breakpoints,
      [moduleId]: (s.breakpoints[moduleId] || []).filter(b => b.line !== line),
    },
  })),

  clearBreakpoints: (moduleId) => set((s) => {
    const next = { ...s.breakpoints };
    delete next[moduleId];
    return { breakpoints: next };
  }),

  setScopes: (scopes) => set({ scopes }),
  setCallStack: (frames) => set({ callStack: frames }),
  setCurrentFrame: (id) => set({ currentFrameId: id }),

  addWatchExpression: (expression) => set((s) => ({
    watchExpressions: [...s.watchExpressions, { id: `watch-${Date.now()}`, expression }],
  })),

  removeWatchExpression: (id) => set((s) => ({
    watchExpressions: s.watchExpressions.filter(w => w.id !== id),
  })),

  updateWatchResult: (id, result, error) => set((s) => ({
    watchExpressions: s.watchExpressions.map(w =>
      w.id === id ? { ...w, result, error } : w
    ),
  })),

  setCurrentLine: (line, file) => set({ currentLine: line, currentFile: file }),

  reset: () => set({
    sessionId: null,
    executionState: 'idle',
    scopes: [],
    callStack: [],
    currentFrameId: null,
    currentLine: null,
    currentFile: null,
  }),
}));
