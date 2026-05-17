import { useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { youtubeApi, instagramApi } from '../services/api';
import { useDownloadStore } from '../store/downloadStore';
import type { VideoMetadata, VideoFormat, Download } from '../types';

type Platform = 'youtube' | 'instagram';

interface UseDownloadReturn {
  // Metadata fetching
  metadata: VideoMetadata | null;
  isFetchingMeta: boolean;
  fetchMeta: (url: string, platform: Platform) => Promise<void>;
  clearMeta: () => void;

  // Download
  isDownloading: boolean;
  downloadProgress: number;
  currentDownload: Download | null;
  startDownload: (url: string, platform: Platform, format?: VideoFormat) => Promise<void>;
  resetDownload: () => void;
}

const POLL_INTERVAL_MS = 1500;

export const useDownload = (): UseDownloadReturn => {
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [currentDownload, setCurrentDownload] = useState<Download | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { addDownload } = useDownloadStore();

  // ─── Fetch Metadata ──────────────────────────────────────────────────────────
  const fetchMeta = useCallback(async (url: string, platform: Platform) => {
    setIsFetchingMeta(true);
    setMetadata(null);
    try {
      const apiCall = platform === 'youtube' ? youtubeApi.getMetadata : instagramApi.getMetadata;
      const res = await apiCall(url);
      if (res.success && res.data) {
        setMetadata(res.data);
      } else {
        throw new Error(res.message || 'Failed to fetch video info');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch metadata';
      toast.error(message);
    } finally {
      setIsFetchingMeta(false);
    }
  }, []);

  const clearMeta = useCallback(() => setMetadata(null), []);

  // ─── Stop polling ────────────────────────────────────────────────────────────
  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  // ─── Start Download ──────────────────────────────────────────────────────────
  const startDownload = useCallback(
    async (url: string, platform: Platform, format?: VideoFormat) => {
      setIsDownloading(true);
      setDownloadProgress(0);
      setCurrentDownload(null);

      try {
        // Kick off the download on the backend
        const startFn =
          platform === 'youtube'
            ? () => youtubeApi.startDownload(url, format?.formatId, format?.quality)
            : () => instagramApi.startDownload(url);

        const res = await startFn();
        if (!res.success || !res.downloadId) {
          throw new Error(res.message || 'Failed to start download');
        }

        const { downloadId } = res;
        toast.success('Server processing started...');

        // Poll for progress
        const getProgress =
          platform === 'youtube' ? youtubeApi.getProgress : instagramApi.getProgress;

        pollRef.current = setInterval(async () => {
          try {
            const progressRes = await getProgress(downloadId);
            const dl = progressRes.data;
            if (!dl) return;

            setCurrentDownload(dl);
            setDownloadProgress(dl.progress);

            if (dl.status === 'completed') {
              stopPolling();
              
              toast.success('Server complete. Saving to device...');
              
              if (Capacitor.isNativePlatform()) {
                  try {
                      const result = await Filesystem.downloadFile({
                          url: dl.fileUrl,
                          path: `MediaSaver/${dl.platform}/${dl.fileName}`,
                          directory: Directory.Documents,
                          recursive: true
                      });
                      if (result.path) {
                          dl.filePath = result.path;
                          dl.fileUrl = Capacitor.convertFileSrc(result.path);
                      }
                      addDownload(dl);
                      setIsDownloading(false);
                      setDownloadProgress(100);
                      toast.success('✅ Saved to device!');
                  } catch (e) {
                      toast.error('Failed to save to device storage');
                      setIsDownloading(false);
                  }
              } else {
                  // Web fallback
                  const a = document.createElement('a');
                  a.href = dl.downloadUrl || dl.fileUrl;
                  a.download = dl.fileName || 'download.mp4';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  addDownload(dl);
                  setIsDownloading(false);
                  setDownloadProgress(100);
                  toast.success('✅ Download complete!');
              }
            } else if (dl.status === 'failed') {
              stopPolling();
              setIsDownloading(false);
              toast.error(`Download failed: ${dl.errorMessage || 'Unknown error'}`);
            }
          } catch {
            // Ignore poll errors, keep trying
          }
        }, POLL_INTERVAL_MS);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Download failed';
        toast.error(message);
        setIsDownloading(false);
        stopPolling();
      }
    },
    [addDownload, stopPolling]
  );

  const resetDownload = useCallback(() => {
    stopPolling();
    setIsDownloading(false);
    setDownloadProgress(0);
    setCurrentDownload(null);
  }, [stopPolling]);

  return {
    metadata,
    isFetchingMeta,
    fetchMeta,
    clearMeta,
    isDownloading,
    downloadProgress,
    currentDownload,
    startDownload,
    resetDownload,
  };
};
