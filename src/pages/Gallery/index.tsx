import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Share } from '@capacitor/share';
import { Search, Filter, RefreshCw, XCircle } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { MediaCard } from '../../components/media/MediaCard';
import { useDownloadStore } from '../../store/downloadStore';
import type { Download } from '../../types';

export const GalleryPage = () => {
  const navigate = useNavigate();
  const {
    downloads,
    filter,
    setFilter,
    removeDownload,
    filteredDownloads,
  } = useDownloadStore();

  const handleShare = async (dl: Download) => {
    try {
      if (dl.fileUrl) {
        await Share.share({
          title: dl.title,
          url: dl.fileUrl,
          dialogTitle: 'Share with',
        });
      }
    } catch {
      // ignore
    }
  };

  const platforms = [
    { id: '', label: 'All' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'instagram', label: 'Instagram' },
  ];

  const results = filteredDownloads();

  return (
    <div className="page-container flex flex-col h-screen">
      <Header
        title="Gallery"
        rightElement={
          <div />
        }
      />

      {/* Search & Filter */}
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search downloads..."
            value={filter.search}
            onChange={(e) => setFilter({ search: e.target.value })}
            className="input-field pl-10 py-2.5 text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          <div className="flex items-center gap-2 px-2 border-r border-surface-500/30">
            <Filter size={14} className="text-white/40" />
          </div>
          {platforms.map((p) => (
            <button
              key={p.id}
              onClick={() => setFilter({ platform: p.id })}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filter.platform === p.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-700 text-white/60 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-6 space-y-2 hide-scrollbar">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-white/40">
            <XCircle size={40} className="mb-2 opacity-20" />
            <p>No downloads found</p>
          </div>
        ) : (
          results.map((dl) => (
            <MediaCard
              key={dl.downloadId}
              download={dl}
              onClick={() => navigate(`/preview/${dl.downloadId}`)}
              onShare={handleShare}
              onDelete={removeDownload}
            />
          ))
        )}
      </div>
    </div>
  );
};
