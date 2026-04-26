import { create } from 'zustand';

export interface LSPDiagnostic {
  range: {
    startLine: number;
    startCharacter: number;
    endLine: number;
    endCharacter: number;
  };
  severity: number; // 1=Error, 2=Warning, 3=Information, 4=Hint
  message: string;
  source?: string;
  code?: string | number;
}

type Severity = 'error' | 'warning' | 'info' | 'hint';

function severityLabel(s: number): Severity {
  switch (s) {
    case 1: return 'error';
    case 2: return 'warning';
    case 3: return 'info';
    case 4: return 'hint';
    default: return 'info';
  }
}

interface DiagnosticsState {
  // Map of moduleId → diagnostics array
  diagnostics: Record<string, LSPDiagnostic[]>;
  setDiagnostics: (moduleId: string, diagnostics: LSPDiagnostic[]) => void;
  clearDiagnostics: (moduleId: string) => void;
  getSummary: (moduleId: string) => { errors: number; warnings: number; infos: number };
  getGlobalSummary: () => { errors: number; warnings: number; infos: number };
}

export const useLSPDiagnostics = create<DiagnosticsState>((set, get) => ({
  diagnostics: {},

  setDiagnostics: (moduleId, diagnostics) => {
    set((s) => ({
      diagnostics: { ...s.diagnostics, [moduleId]: diagnostics },
    }));
  },

  clearDiagnostics: (moduleId) => {
    set((s) => {
      const next = { ...s.diagnostics };
      delete next[moduleId];
      return { diagnostics: next };
    });
  },

  getSummary: (moduleId) => {
    const diags = get().diagnostics[moduleId] || [];
    let errors = 0, warnings = 0, infos = 0;
    for (const d of diags) {
      const s = severityLabel(d.severity);
      if (s === 'error') errors++;
      else if (s === 'warning') warnings++;
      else infos++;
    }
    return { errors, warnings, infos };
  },

  getGlobalSummary: () => {
    const allDiags = Object.values(get().diagnostics).flat();
    let errors = 0, warnings = 0, infos = 0;
    for (const d of allDiags) {
      const s = severityLabel(d.severity);
      if (s === 'error') errors++;
      else if (s === 'warning') warnings++;
      else infos++;
    }
    return { errors, warnings, infos };
  },
}));
