// ─── Download record (mirrors backend model) ──────────────────────────────────
export interface Download {
  _id: string;
  downloadId: string;
  platform: 'youtube' | 'instagram' | 'whatsapp';
  sourceUrl: string;
  title: string;
  thumbnail: string;
  duration: number;
  fileSize: number;
  mimeType: string;
  quality: string;
  format: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  downloadUrl?: string;
  status: 'pending' | 'fetching' | 'downloading' | 'completed' | 'failed';
  progress: number;
  errorMessage: string;
  createdAt: string;
  updatedAt: string;
}

// ─── YouTube video format ──────────────────────────────────────────────────────
export interface VideoFormat {
  formatId: string;
  quality: string;
  height: number;
  ext: string;
  filesize: number;
  fps: number;
  vcodec: string;
  acodec: string;
}

// ─── Video metadata (returned by /metadata endpoints) ────────────────────────
export interface VideoMetadata {
  title: string;
  thumbnail: string;
  duration: number;
  channel: string;
  viewCount: number;
  uploadDate: string;
  description: string;
  formats: VideoFormat[];
}

// ─── Download stats ────────────────────────────────────────────────────────────
export interface DownloadStats {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
  platforms: Record<string, number>;
}

// ─── API response wrapper ──────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  downloadId?: string;
}

// ─── WhatsApp status file (local device) ──────────────────────────────────────
export interface WhatsAppStatus {
  name: string;
  uri: string;
  type: 'video' | 'image';
  size: number;
  mtime?: string;
}

// ─── App settings ─────────────────────────────────────────────────────────────
export interface AppSettings {
  apiBaseUrl: string;
  defaultQuality: string;
  autoDeleteAfterDownload: boolean;
}
