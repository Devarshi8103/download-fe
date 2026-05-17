import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Filesystem } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import type { Download, DownloadStats } from '../types';

interface DownloadStore {
  downloads: Download[];
  filter: { platform: string; search: string };

  addDownload: (dl: Download) => void;
  updateDownload: (downloadId: string, updates: Partial<Download>) => void;
  removeDownload: (downloadId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  setFilter: (filter: Partial<DownloadStore['filter']>) => void;

  filteredDownloads: () => Download[];
  getStats: () => DownloadStats;
}

export const useDownloadStore = create<DownloadStore>()(
  persist(
    (set, get) => ({
      downloads: [],
      filter: { platform: '', search: '' },

      addDownload: (dl) => {
        set((state) => ({ downloads: [dl, ...state.downloads] }));
      },

      updateDownload: (downloadId, updates) => {
        set((state) => ({
          downloads: state.downloads.map((d) =>
            d.downloadId === downloadId ? { ...d, ...updates } : d
          ),
        }));
      },

      removeDownload: async (downloadId) => {
        const dl = get().downloads.find(d => d.downloadId === downloadId);
        if (dl && Capacitor.isNativePlatform() && dl.filePath) {
            try {
                await Filesystem.deleteFile({ path: dl.filePath });
            } catch (e) {}
        }
        set((state) => ({
          downloads: state.downloads.filter((d) => d.downloadId !== downloadId),
        }));
      },

      clearAll: async () => {
        const { downloads } = get();
        if (Capacitor.isNativePlatform()) {
            for (const dl of downloads) {
                if (dl.filePath) {
                    try { await Filesystem.deleteFile({ path: dl.filePath }); } catch (e) {}
                }
            }
        }
        set({ downloads: [] });
      },

      setFilter: (filter) => {
        set((state) => ({ filter: { ...state.filter, ...filter } }));
      },

      filteredDownloads: () => {
        const { downloads, filter } = get();
        return downloads.filter((d) => {
          const matchPlatform = filter.platform ? d.platform === filter.platform : true;
          const matchSearch = filter.search
            ? d.title.toLowerCase().includes(filter.search.toLowerCase()) ||
              d.sourceUrl.toLowerCase().includes(filter.search.toLowerCase())
            : true;
          return matchPlatform && matchSearch;
        });
      },

      getStats: () => {
        const { downloads } = get();
        const total = downloads.length;
        const completed = downloads.filter(d => d.status === 'completed').length;
        const failed = downloads.filter(d => d.status === 'failed').length;
        const inProgress = total - completed - failed;
        
        const platforms: Record<string, number> = {};
        downloads.forEach(d => {
            platforms[d.platform] = (platforms[d.platform] || 0) + 1;
        });

        return { total, completed, failed, inProgress, platforms };
      }
    }),
    {
      name: 'mediasaver-downloads',
    }
  )
);
