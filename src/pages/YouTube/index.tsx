import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Download, Youtube, Loader2, X } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { useDownload } from '../../hooks/useDownload';
import { MetadataSkeleton } from '../../components/common/SkeletonLoader';
import { ProgressBar } from '../../components/common/ProgressBar';
import type { VideoFormat } from '../../types';

export const YouTubePage = () => {
  const [url, setUrl] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<VideoFormat | null>(null);

  const {
    metadata,
    isFetchingMeta,
    fetchMeta,
    clearMeta,
    isDownloading,
    downloadProgress,
    startDownload,
    resetDownload,
  } = useDownload();

  const handleFetch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    fetchMeta(url, 'youtube');
  };

  const handleDownload = () => {
    if (!metadata || !selectedFormat) return;
    startDownload(url, 'youtube', selectedFormat);
  };

  const clearAll = () => {
    setUrl('');
    clearMeta();
    resetDownload();
    setSelectedFormat(null);
  };

  return (
    <div className="page-container flex flex-col h-screen">
      <Header title="YouTube" showBack />

      {/* URL Input Form */}
      <form onSubmit={handleFetch} className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Youtube size={20} className="text-red-400" />
        </div>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste YouTube link here..."
          className="input-field pl-12 pr-12"
          required
        />
        {url && (
          <button
            type="button"
            onClick={clearAll}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/40 hover:text-white"
          >
            <X size={18} />
          </button>
        )}
      </form>

      <button
        onClick={handleFetch}
        disabled={!url || isFetchingMeta || isDownloading}
        className="btn-primary w-full mb-6"
      >
        {isFetchingMeta ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>
            <Search size={20} />
            Find Video
          </>
        )}
      </button>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pb-6 space-y-6 hide-scrollbar">
        {isFetchingMeta && <MetadataSkeleton />}

        <AnimatePresence>
          {metadata && !isFetchingMeta && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card overflow-hidden flex flex-col"
            >
              {/* Thumbnail */}
              <div className="w-full aspect-video bg-surface-800 relative">
                <img
                  src={metadata.thumbnail}
                  alt={metadata.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-900/90 via-surface-900/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="font-bold text-white text-lg leading-tight line-clamp-2 drop-shadow-md">
                    {metadata.title}
                  </h3>
                  <p className="text-sm text-white/70 mt-1">{metadata.channel}</p>
                </div>
              </div>

              {/* Quality Selection */}
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">
                  Select Quality
                </p>
                
                <div className="grid grid-cols-2 gap-2 mb-4 overflow-y-auto max-h-[40vh] hide-scrollbar pr-1">
                  {metadata.formats.map((f) => (
                    <button
                      key={f.formatId}
                      onClick={() => setSelectedFormat(f)}
                      disabled={isDownloading}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                        selectedFormat?.formatId === f.formatId
                          ? 'bg-primary-500/20 border-primary-500 text-white'
                          : 'bg-surface-600/50 border-surface-500/50 text-white/70 hover:bg-surface-600 hover:text-white'
                      }`}
                    >
                      <span className="font-bold text-lg">{f.quality}</span>
                      <span className="text-[10px] uppercase opacity-60">
                        {f.ext} • {f.filesize > 0 ? `${(f.filesize / 1024 / 1024).toFixed(1)} MB` : 'Size unknown'}
                      </span>
                      {selectedFormat?.formatId === f.formatId && (
                        <motion.div
                          layoutId="yt-format-select"
                          className="absolute inset-0 rounded-xl border-2 border-primary-400"
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        />
                      )}
                    </button>
                  ))}
                </div>

                {/* Download Action */}
                <div className="mt-auto pt-4 border-t border-surface-500/30">
                  {isDownloading ? (
                    <div className="space-y-3">
                      <ProgressBar progress={downloadProgress} />
                      <button onClick={resetDownload} className="btn-ghost w-full text-sm">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleDownload}
                      disabled={!selectedFormat}
                      className="btn-primary w-full"
                    >
                      <Download size={20} />
                      Download {selectedFormat?.quality || ''}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
