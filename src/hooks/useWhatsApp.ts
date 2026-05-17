import { useState, useCallback } from 'react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import toast from 'react-hot-toast';
import type { WhatsAppStatus } from '../types';

// WhatsApp statuses path on Android (works for most versions)
const WA_STATUS_PATH = 'Android/media/com.whatsapp/WhatsApp/Media/.Statuses';
// Fallback path for older Android versions
const WA_STATUS_PATH_LEGACY = 'WhatsApp/Media/.Statuses';

export const useWhatsApp = () => {
  const [statuses, setStatuses] = useState<WhatsAppStatus[]>([]);
  const [savedStatuses, setSavedStatuses] = useState<WhatsAppStatus[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  // ─── Request storage permission ────────────────────────────────────────────
  const requestPermission = useCallback(async () => {
    try {
      // On Android, Filesystem plugin handles permissions via Android manifest
      // We attempt a read to trigger the permission dialog
      await Filesystem.readdir({ path: 'DCIM', directory: Directory.ExternalStorage });
      setHasPermission(true);
      return true;
    } catch {
      toast.error('Storage permission denied. Please grant permission in Settings.');
      setHasPermission(false);
      return false;
    }
  }, []);

  // ─── Load WhatsApp statuses ────────────────────────────────────────────────
  const loadStatuses = useCallback(async () => {
    setIsLoading(true);
    setStatuses([]);

    let files: { name: string }[] = [];
    let usedPath = WA_STATUS_PATH;

    try {
      // Try Android 10+ path first
      const result = await Filesystem.readdir({
        path: WA_STATUS_PATH,
        directory: Directory.ExternalStorage,
      });
      files = result.files || [];
    } catch {
      try {
        // Fallback: older path
        const result = await Filesystem.readdir({
          path: WA_STATUS_PATH_LEGACY,
          directory: Directory.ExternalStorage,
        });
        files = result.files || [];
        usedPath = WA_STATUS_PATH_LEGACY;
      } catch {
        toast.error('Could not access WhatsApp statuses. Make sure WhatsApp is installed and permission is granted.');
        setIsLoading(false);
        return;
      }
    }

    // Filter media files only
    const mediaFiles = files.filter((f) =>
      /\.(mp4|3gp|jpg|jpeg|png|gif|webp)$/i.test(f.name)
    );

    const mapped: WhatsAppStatus[] = mediaFiles.map((f) => ({
      name: f.name,
      uri: `${usedPath}/${f.name}`,
      type: /\.(mp4|3gp)$/i.test(f.name) ? 'video' : 'image',
      size: 0,
    }));

    setStatuses(mapped);
    setIsLoading(false);
  }, []);

  // ─── Load saved statuses from app's private folder ─────────────────────────
  const loadSavedStatuses = useCallback(async () => {
    try {
      const result = await Filesystem.readdir({
        path: 'MediaSaver/WhatsApp',
        directory: Directory.Documents,
      });

      const files = (result.files || []).filter((f) =>
        /\.(mp4|3gp|jpg|jpeg|png|gif|webp)$/i.test(f.name)
      );

      const mapped: WhatsAppStatus[] = files.map((f) => ({
        name: f.name,
        uri: `MediaSaver/WhatsApp/${f.name}`,
        type: /\.(mp4|3gp)$/i.test(f.name) ? 'video' : 'image',
        size: 0,
      }));

      setSavedStatuses(mapped);
    } catch {
      setSavedStatuses([]);
    }
  }, []);

  // ─── Save a status to app documents ───────────────────────────────────────
  const saveStatus = useCallback(async (status: WhatsAppStatus) => {
    try {
      // Read from WhatsApp folder
      const file = await Filesystem.readFile({
        path: status.uri,
        directory: Directory.ExternalStorage,
      });

      // Write to our app folder
      await Filesystem.writeFile({
        path: `MediaSaver/WhatsApp/${status.name}`,
        data: file.data as string,
        directory: Directory.Documents,
        recursive: true,
      });

      toast.success('Status saved!');
      await loadSavedStatuses();
    } catch (err) {
      toast.error('Failed to save status');
      console.error(err);
    }
  }, [loadSavedStatuses]);

  // ─── Delete a saved status ─────────────────────────────────────────────────
  const deleteSavedStatus = useCallback(async (status: WhatsAppStatus) => {
    try {
      await Filesystem.deleteFile({
        path: status.uri,
        directory: Directory.Documents,
      });
      toast.success('Deleted');
      await loadSavedStatuses();
    } catch {
      toast.error('Failed to delete');
    }
  }, [loadSavedStatuses]);

  // ─── Share a status ────────────────────────────────────────────────────────
  const shareStatus = useCallback(async (status: WhatsAppStatus) => {
    try {
      const fileResult = await Filesystem.getUri({
        path: status.uri,
        directory: Directory.Documents,
      });

      await Share.share({
        title: 'Share via MediaSaver',
        url: fileResult.uri,
        dialogTitle: 'Share this status',
      });
    } catch {
      toast.error('Failed to share');
    }
  }, []);

  return {
    statuses,
    savedStatuses,
    isLoading,
    hasPermission,
    requestPermission,
    loadStatuses,
    loadSavedStatuses,
    saveStatus,
    deleteSavedStatus,
    shareStatus,
  };
};
