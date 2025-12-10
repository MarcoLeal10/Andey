import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AppSettings {
  lowStockThreshold: number;
  warningStockThreshold: number;
  theme: 'dark' | 'light' | 'system';
  autoBackup: boolean;
  backupInterval: number; // en minutos
}

interface SettingsState {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

const defaultSettings: AppSettings = {
  lowStockThreshold: 5,
  warningStockThreshold: 20,
  theme: 'dark',
  autoBackup: true,
  backupInterval: 30,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: 'electroparts-settings',
    }
  )
);
