import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Download, Instagram, Loader2, X } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { useDownload } from '../../hooks/useDownload';
import { MetadataSkeleton } from '../../components/common/SkeletonLoader';
import { ProgressBar } from '../../components/common/ProgressBar';

export const InstagramPage = () => {
  const [url, setUrl] = useState('');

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
    fetchMeta(url, 'instagram');
  };

  const handleDownload = () => {
    if (!metadata) return;
    startDownload(url, 'instagram'); // Format is always 'best' for Instagram
  };

  const clearAll = () => {
    setUrl('');
    clearMeta();
    resetDownload();
  };

  return (
    <div className="page-container flex flex-col h-screen">
      <Header title="Instagram" showBack />

      {/* URL Input Form */}
      <form onSubmit={handleFetch} className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Instagram size={20} className="text-pink-400" />
        </div>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste Reel or Post link here..."
          className="input-field pl-12 pr-12 focus:border-pink-500/60 focus:ring-pink-500/15"
          style={{ '--tw-ring-color': 'rgba(236,72,153,0.15)' } as React.CSSProperties}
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
        className="w-full mb-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        style={{ background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}
      >
        {isFetchingMeta ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>
            <Search size={20} />
            Find Media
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
              <div className="w-full aspect-[4/5] max-h-[50vh] bg-surface-800 relative flex items-center justify-center">
                {metadata.thumbnail ? (
                  <img
                    src={metadata.thumbnail}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Instagram size={48} className="text-white/20" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-surface-900/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-sm font-medium text-white/90 line-clamp-3 leading-snug drop-shadow-md">
                    {metadata.title || metadata.description || 'Instagram Post'}
                  </p>
                </div>
              </div>

              {/* Action Area */}
              <div className="p-4">
                {isDownloading ? (
                  <div className="space-y-3">
                    <ProgressBar progress={downloadProgress} color="warning" />
                    <button onClick={resetDownload} className="btn-ghost w-full text-sm">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleDownload}
                    className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-transform active:scale-95"
                    style={{ background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}
                  >
                    <Download size={20} />
                    Download
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
