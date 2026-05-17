import { useEffect, useState } from 'react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Image as ImageIcon } from 'lucide-react';

interface CapacitorImageProps {
  uri: string;
  alt: string;
  className?: string;
}

export const CapacitorImage = ({ uri, alt, className = '' }: CapacitorImageProps) => {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadImage = async () => {
      if (!Capacitor.isNativePlatform()) return;

      try {
        // Find correct directory based on path
        const directory = uri.startsWith('MediaSaver') 
          ? Directory.Documents 
          : Directory.ExternalStorage;

        const file = await Filesystem.readFile({
          path: uri,
          directory,
        });

        if (isMounted) {
          // Add data URI prefix based on extension
          const ext = uri.split('.').pop()?.toLowerCase();
          const mime = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
          setSrc(`data:${mime};base64,${file.data}`);
        }
      } catch (err) {
        console.error('Failed to load image:', uri, err);
      }
    };

    loadImage();

    return () => {
      isMounted = false;
    };
  }, [uri]);

  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-surface-700 text-white/20 ${className}`}>
        <ImageIcon size={24} />
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} loading="lazy" />;
};
