import { Header } from '../../components/layout/Header';
import { useDownloadStore } from '../../store/downloadStore';
import { useSettingsStore } from '../../store/settingsStore';
import { Trash2, ShieldAlert, Code2, Database } from 'lucide-react';
import toast from 'react-hot-toast';

export const SettingsPage = () => {
  const { clearAll } = useDownloadStore();
  const { settings, updateSettings } = useSettingsStore();

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all download history and files? This cannot be undone.')) {
      try {
        await clearAll();
        toast.success('History cleared successfully');
      } catch {
        toast.error('Failed to clear history');
      }
    }
  };

  return (
    <div className="page-container flex flex-col h-screen">
      <Header title="Settings" showBack />

      <div className="flex-1 overflow-y-auto space-y-6 hide-scrollbar pb-6">
        
        {/* App Settings */}
        <div className="space-y-3">
          <h3 className="section-title">App Preferences</h3>
          
          <div className="glass-card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">Default Quality</p>
                <p className="text-xs text-white/50">Preferred video resolution</p>
              </div>
              <select
                value={settings.defaultQuality}
                onChange={(e) => updateSettings({ defaultQuality: e.target.value })}
                className="bg-surface-800 border border-surface-500/50 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="best">Highest Available</option>
                <option value="1080">1080p</option>
                <option value="720">720p</option>
                <option value="480">480p</option>
              </select>
            </div>

            <hr className="border-surface-500/20" />

            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">API Endpoint</p>
                <p className="text-xs text-white/50">Custom backend URL</p>
              </div>
              <input
                type="text"
                value={settings.apiBaseUrl}
                onChange={(e) => updateSettings({ apiBaseUrl: e.target.value })}
                placeholder="http://..."
                className="bg-surface-800 border border-surface-500/50 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary-500 w-40 text-right"
              />
            </div>
          </div>
        </div>

        {/* Storage */}
        <div className="space-y-3">
          <h3 className="section-title">Storage & Data</h3>
          
          <div className="glass-card p-4 space-y-4">
            <button
              onClick={handleClearHistory}
              className="w-full flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-danger-500/10 text-danger-400 group-hover:bg-danger-500/20 transition-colors">
                  <Trash2 size={18} />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-white">Clear All Downloads</p>
                  <p className="text-xs text-white/50">Delete history and files from server</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* About */}
        <div className="space-y-3">
          <h3 className="section-title">About</h3>
          
          <div className="glass-card p-4 space-y-4">
            <div className="flex items-center gap-3">
              <Code2 size={18} className="text-primary-400" />
              <div>
                <p className="font-semibold text-white">Version</p>
                <p className="text-xs text-white/50">1.0.0-beta</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Database size={18} className="text-accent-400" />
              <div>
                <p className="font-semibold text-white">Powered by</p>
                <p className="text-xs text-white/50">yt-dlp, Node.js, React</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldAlert size={18} className="text-warning-400" />
              <div>
                <p className="font-semibold text-white">Disclaimer</p>
                <p className="text-xs text-white/50 leading-relaxed mt-1">
                  This app is for personal, educational use only. Do not use this tool to download copyrighted material without permission.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
