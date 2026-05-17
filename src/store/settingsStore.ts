import { create } from 'zustand';
import type { AppSettings } from '../types';

interface SettingsStore {
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

export const useSettingsStore = create<SettingsStore>()((set) => ({
  settings: {
    apiBaseUrl: 'http://localhost:5000',
    defaultQuality: 'best',
    autoDeleteAfterDownload: false,
  },
  updateSettings: (updates) =>
    set((state) => ({ settings: { ...state.settings, ...updates } })),
}));
