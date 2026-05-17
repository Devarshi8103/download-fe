import { motion } from 'framer-motion';
import { Share2, Trash2, Play, Image, CheckCircle, AlertCircle, Clock, Download } from 'lucide-react';
import type { Download as DownloadType } from '../../types';
import { ProgressBar } from '../common/ProgressBar';

interface MediaCardProps {
  download: DownloadType;
  onDelete?: (id: string) => void;
  onShare?: (download: DownloadType) => void;
  onClick?: (download: DownloadType) => void;
}

const formatBytes = (bytes: number): string => {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const formatDuration = (sec: number): string => {
  if (!sec) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const PlatformBadge = ({ platform }: { platform: string }) => {
  const map: Record<string, { label: string; cls: string }> = {
    youtube: { label: 'YouTube', cls: 'badge-youtube' },
    instagram: { label: 'Instagram', cls: 'badge-instagram' },
    whatsapp: { label: 'WhatsApp', cls: 'badge-whatsapp' },
  };
  const { label, cls } = map[platform] || { label: platform, cls: 'badge-youtube' };
  return <span className={cls}>{label}</span>;
};

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'completed':
      return <CheckCircle size={14} className="text-success-400" />;
    case 'failed':
      return <AlertCircle size={14} className="text-danger-400" />;
    case 'downloading':
    case 'fetching':
      return <Download size={14} className="text-primary-400 animate-bounce" />;
    default:
      return <Clock size={14} className="text-white/40" />;
  }
};

export const MediaCard = ({ download, onDelete, onShare, onClick }: MediaCardProps) => {
  const isActive = download.status === 'downloading' || download.status === 'fetching';
  const isFailed = download.status === 'failed';
  const isVideo = download.mimeType?.includes('video') || download.platform !== 'instagram';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className={`glass-card p-3 flex gap-3 cursor-pointer active:scale-[0.98] transition-transform ${
        isFailed ? 'border-danger-500/20' : ''
      }`}
      onClick={() => onClick?.(download)}
    >
      {/* Thumbnail */}
      <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-surface-600">
        {download.thumbnail ? (
          <img
            src={download.thumbnail}
            alt={download.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20">
            {isVideo ? <Play size={24} /> : <Image size={24} />}
          </div>
        )}
        {/* Duration badge */}
        {download.duration > 0 && (
          <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1 rounded font-medium">
            {formatDuration(download.duration)}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-1">
          <p className="text-sm font-semibold text-white leading-snug line-clamp-2">
            {download.title || 'Loading...'}
          </p>
          <StatusIcon status={download.status} />
        </div>

        <PlatformBadge platform={download.platform} />

        <div className="flex items-center gap-2 mt-auto">
          <span className="text-xs text-white/40">{formatBytes(download.fileSize)}</span>
          {download.quality && download.quality !== 'best' && (
            <span className="text-xs text-white/40">• {download.quality}</span>
          )}
        </div>

        {/* Progress bar while downloading */}
        {isActive && (
          <ProgressBar progress={download.progress} showLabel={false} className="mt-1" />
        )}

        {/* Error message */}
        {isFailed && (
          <p className="text-xs text-danger-400 line-clamp-1">{download.errorMessage || 'Download failed'}</p>
        )}
      </div>

      {/* Actions */}
      {!isActive && (
        <div className="flex flex-col gap-1 justify-center ml-1" onClick={(e) => e.stopPropagation()}>
          {download.status === 'completed' && onShare && (
            <button
              onClick={() => onShare(download)}
              className="p-2 rounded-lg bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 transition-colors"
            >
              <Share2 size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(download.downloadId)}
              className="p-2 rounded-lg bg-danger-500/10 text-danger-400 hover:bg-danger-500/20 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
};
