import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Share } from '@capacitor/share';
import { Share2, Trash2, AlertCircle } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { useDownloadStore } from '../../store/downloadStore';
import toast from 'react-hot-toast';

export const PreviewPage = () => {
  const { downloadId } = useParams();
  const navigate = useNavigate();
  const { downloads, removeDownload } = useDownloadStore();
  const [isPlaying, setIsPlaying] = useState(false);

  const download = downloads.find((d) => d.downloadId === downloadId);

  // Auto-play video on mount
  useEffect(() => {
    setIsPlaying(true);
  }, []);

  if (!download) {
    return (
      <div className="page-container flex flex-col h-screen">
        <Header title="Not Found" showBack />
        <div className="flex-1 flex flex-col items-center justify-center text-white/50">
          <AlertCircle size={48} className="mb-4 opacity-50" />
          <p>Media not found or deleted.</p>
          <button onClick={() => navigate(-1)} className="mt-4 text-primary-400">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isVideo = download.mimeType?.includes('video') || download.platform !== 'instagram';

  const handleShare = async () => {
    try {
      if (download.fileUrl) {
        await Share.share({
          title: download.title,
          url: download.fileUrl,
          dialogTitle: 'Share with',
        });
      }
    } catch {
      toast.error('Failed to share');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      await removeDownload(download.downloadId);
      toast.success('Deleted');
      navigate(-1);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-black">
      {/* Absolute Header overlay */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent pt-safe px-4 pb-6">
        <Header title="Preview" showBack />
      </div>

      {/* Media Viewer */}
      <div className="flex-1 flex items-center justify-center relative bg-black mt-16 mb-20">
        {isVideo ? (
          <video
            src={download.fileUrl}
            poster={download.thumbnail}
            controls
            autoPlay={isPlaying}
            playsInline
            className="w-full max-h-full object-contain"
          />
        ) : (
          <img
            src={download.fileUrl || download.thumbnail}
            alt={download.title}
            className="w-full max-h-full object-contain"
          />
        )}
      </div>

      {/* Info & Actions Bottom Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black via-black/80 to-transparent pb-safe px-4 pt-6">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-bold text-lg line-clamp-2 leading-snug drop-shadow-md">
              {download.title}
            </h2>
            <p className="text-white/60 text-xs mt-1 capitalize">
              {download.platform} • {(download.fileSize / 1024 / 1024).toFixed(1)} MB
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleShare}
              className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <Share2 size={20} />
            </button>
            <button
              onClick={handleDelete}
              className="w-12 h-12 rounded-full bg-danger-500/20 backdrop-blur-md flex items-center justify-center text-danger-400 hover:bg-danger-500/30 transition-colors"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
