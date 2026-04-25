import { create } from 'zustand';
import { api } from '../api/client';

export interface SettingsState {
  apiUrl: string;
  modelName: string;
  apiKey: string;
  apiKeySource: 'manual' | 'env';
  apiKeySet: boolean;
  loading: boolean;
  saving: boolean;
  testing: boolean;
  testResult: { success: boolean; error?: string } | null;
  panelOpen: boolean;

  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
  testConnection: () => Promise<void>;
  setApiUrl: (url: string) => void;
  setModelName: (name: string) => void;
  setApiKey: (key: string) => void;
  setApiKeySource: (source: 'manual' | 'env') => void;
  openPanel: () => void;
  closePanel: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  apiUrl: '',
  modelName: '',
  apiKey: '',
  apiKeySource: 'manual',
  apiKeySet: false,
  loading: false,
  saving: false,
  testing: false,
  testResult: null,
  panelOpen: false,

  loadSettings: async () => {
    set({ loading: true });
    try {
      const data = await api.getSettings();
      set({
        apiUrl: data.apiUrl || '',
        modelName: data.modelName || '',
        apiKeySet: data.apiKeySet || false,
        apiKeySource: data.apiKeySource || 'manual',
        apiKey: '', // Never load actual key back
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  saveSettings: async () => {
    const { apiUrl, modelName, apiKey, apiKeySource } = get();
    set({ saving: true });
    try {
      await api.updateSettings({
        apiUrl,
        modelName,
        apiKey: apiKeySource === 'manual' ? apiKey : undefined,
        apiKeySource,
      });
      set({
        saving: false,
        apiKeySet: apiKeySource === 'env' ? true : !!apiKey,
        testResult: null,
      });
    } catch (err) {
      set({ saving: false });
    }
  },

  testConnection: async () => {
    set({ testing: true, testResult: null });
    try {
      // Save first to ensure latest settings are used
      await get().saveSettings();
      const result = await api.testConnection();
      set({ testing: false, testResult: result });
    } catch (err: any) {
      set({ testing: false, testResult: { success: false, error: err.message } });
    }
  },

  setApiUrl: (url) => set({ apiUrl: url }),
  setModelName: (name) => set({ modelName: name }),
  setApiKey: (key) => set({ apiKey: key }),
  setApiKeySource: (source) => set({ apiKeySource: source }),
  openPanel: () => set({ panelOpen: true }),
  closePanel: () => set({ panelOpen: false, testResult: null }),
}));
