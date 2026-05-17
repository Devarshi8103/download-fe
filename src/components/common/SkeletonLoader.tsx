interface SkeletonProps {
  className?: string;
  count?: number;
}

export const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`skeleton ${className}`} />
);

export const MediaCardSkeleton = () => (
  <div className="glass-card p-3 flex gap-3">
    <Skeleton className="w-20 h-20 rounded-xl flex-shrink-0" />
    <div className="flex-1 space-y-2 py-1">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  </div>
);

export const MetadataSkeleton = () => (
  <div className="glass-card p-4 space-y-4">
    <Skeleton className="w-full h-48 rounded-xl" />
    <Skeleton className="h-5 w-4/5" />
    <Skeleton className="h-4 w-2/3" />
    <div className="grid grid-cols-3 gap-2 pt-2">
      {[...Array(3)].map((_, i) => (
        <Skeleton key={i} className="h-10 rounded-xl" />
      ))}
    </div>
  </div>
);

export const StatusGridSkeleton = ({ count = 6 }: SkeletonProps) => (
  <div className="grid grid-cols-3 gap-2">
    {[...Array(count)].map((_, i) => (
      <Skeleton key={i} className="aspect-square rounded-xl" />
    ))}
  </div>
);

export const GalleryGridSkeleton = ({ count = 6 }: SkeletonProps) => (
  <div className="grid grid-cols-2 gap-3">
    {[...Array(count)].map((_, i) => (
      <div key={i} className="glass-card p-2 space-y-2">
        <Skeleton className="w-full aspect-video rounded-lg" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    ))}
  </div>
);
