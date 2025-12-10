import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Project } from '@/types/inventory';

export interface BackupEntry {
  id: string;
  timestamp: Date;
  description: string;
  projects: Project[];
}

interface BackupState {
  backups: BackupEntry[];
  maxBackups: number;
  createBackup: (projects: Project[], description: string) => void;
  restoreBackup: (backupId: string) => Project[] | null;
  deleteBackup: (backupId: string) => void;
  clearAllBackups: () => void;
  getBackups: () => BackupEntry[];
}

export const useBackupStore = create<BackupState>()(
  persist(
    (set, get) => ({
      backups: [],
      maxBackups: 20,

      createBackup: (projects, description) => {
        const newBackup: BackupEntry = {
          id: `backup-${Date.now()}`,
          timestamp: new Date(),
          description,
          projects: JSON.parse(JSON.stringify(projects)), // Deep clone
        };

        set((state) => {
          const updatedBackups = [newBackup, ...state.backups].slice(0, state.maxBackups);
          return { backups: updatedBackups };
        });
      },

      restoreBackup: (backupId) => {
        const backup = get().backups.find((b) => b.id === backupId);
        if (backup) {
          return JSON.parse(JSON.stringify(backup.projects));
        }
        return null;
      },

      deleteBackup: (backupId) => {
        set((state) => ({
          backups: state.backups.filter((b) => b.id !== backupId),
        }));
      },

      clearAllBackups: () => {
        set({ backups: [] });
      },

      getBackups: () => get().backups,
    }),
    {
      name: 'electroparts-backups',
      partialize: (state) => ({
        backups: state.backups.map((b) => ({
          ...b,
          timestamp: b.timestamp instanceof Date ? b.timestamp.toISOString() : b.timestamp,
        })),
        maxBackups: state.maxBackups,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.backups = state.backups.map((b) => ({
            ...b,
            timestamp: new Date(b.timestamp),
          }));
        }
      },
    }
  )
);
