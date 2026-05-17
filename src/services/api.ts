import axios from 'axios';
import type { ApiResponse, VideoMetadata, Download, DownloadStats } from '../types';

// ─── Base URL: In dev, Vite proxies /api → localhost:5000 ─────────────────────
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Response interceptor — unwrap or throw on errors ─────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── YouTube API ───────────────────────────────────────────────────────────────
export const youtubeApi = {
  getMetadata: (url: string) =>
    api.post<ApiResponse<VideoMetadata>>('/youtube/metadata', { url }).then((r) => r.data),

  startDownload: (url: string, formatId?: string, quality?: string) =>
    api
      .post<ApiResponse>('/youtube/download', { url, formatId, quality })
      .then((r) => r.data),

  getProgress: (downloadId: string) =>
    api
      .get<ApiResponse<Download>>(`/youtube/progress/${downloadId}`)
      .then((r) => r.data),
};

// ─── Instagram API ─────────────────────────────────────────────────────────────
export const instagramApi = {
  getMetadata: (url: string) =>
    api.post<ApiResponse<VideoMetadata>>('/instagram/metadata', { url }).then((r) => r.data),

  startDownload: (url: string) =>
    api
      .post<ApiResponse>('/instagram/download', { url })
      .then((r) => r.data),

  getProgress: (downloadId: string) =>
    api
      .get<ApiResponse<Download>>(`/instagram/progress/${downloadId}`)
      .then((r) => r.data),
};

export default api;
