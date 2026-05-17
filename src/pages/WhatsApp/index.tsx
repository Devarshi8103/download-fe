import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Share2, Download, Trash2, FolderLock, RefreshCw, Play, Image as ImageIcon } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { useWhatsApp } from '../../hooks/useWhatsApp';
import { StatusGridSkeleton } from '../../components/common/SkeletonLoader';
import { CapacitorImage } from '../../components/media/CapacitorImage';
import type { WhatsAppStatus } from '../../types';

export const WhatsAppPage = () => {
  const [activeTab, setActiveTab] = useState<'available' | 'saved'>('available');
  
  const {
    statuses,
    savedStatuses,
    isLoading,
    hasPermission,
    requestPermission,
    loadStatuses,
    loadSavedStatuses,
    saveStatus,
    deleteSavedStatus,
    shareStatus,
  } = useWhatsApp();

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      if (hasPermission) {
        loadStatuses();
      }
      loadSavedStatuses();
    }
  }, [hasPermission, loadStatuses, loadSavedStatuses]);

  const activeItems = activeTab === 'available' ? statuses : savedStatuses;

  if (!Capacitor.isNativePlatform()) {
    return (
      <div className="page-container flex flex-col items-center justify-center text-center p-6">
        <FolderLock size={64} className="text-white/20 mb-4" />
        <h2 className="text-xl font-bold mb-2">Mobile Only Feature</h2>
        <p className="text-white/50 text-sm">WhatsApp status saving is only available on Android devices.</p>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="page-container flex flex-col items-center justify-center text-center p-6">
        <FolderLock size={64} className="text-success-500/40 mb-4" />
        <h2 className="text-xl font-bold mb-2">Storage Permission Required</h2>
        <p className="text-white/50 text-sm mb-6">
          We need access to your device storage to find and save WhatsApp statuses.
        </p>
        <button onClick={requestPermission} className="btn-primary">
          Grant Permission
        </button>
      </div>
    );
  }

  return (
    <div className="page-container flex flex-col h-screen">
      <Header
        title="WhatsApp Status"
        rightElement={
          activeTab === 'available' && (
            <button
              onClick={loadStatuses}
              disabled={isLoading}
              className="p-2 rounded-xl bg-surface-700/60 border border-surface-500/30 text-white/70 hover:text-white transition-colors active:scale-95"
            >
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="flex gap-2 p-1 mb-4 bg-surface-700/50 rounded-xl border border-surface-500/30">
        {(['available', 'saved'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg capitalize transition-colors ${
              activeTab === tab ? 'bg-surface-600 text-white shadow-sm' : 'text-white/40 hover:text-white/80'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Grid */}
      <div className="flex-1 overflow-y-auto pb-6 hide-scrollbar">
        {isLoading && activeTab === 'available' ? (
          <StatusGridSkeleton count={9} />
        ) : activeItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <p className="text-white/40 text-sm">No statuses found</p>
            {activeTab === 'available' && (
              <p className="text-white/30 text-xs mt-1">Make sure you have viewed them in WhatsApp first.</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <AnimatePresence>
              {activeItems.map((status) => (
                <motion.div
                  key={status.uri}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="relative aspect-square rounded-xl overflow-hidden bg-surface-800 group"
                >
                  <CapacitorImage uri={status.uri} alt={status.name} className="w-full h-full object-cover" />
                  
                  {/* Type icon */}
                  <div className="absolute top-1 left-1 p-1 bg-black/50 rounded-md">
                    {status.type === 'video' ? <Play size={12} className="text-white" /> : <ImageIcon size={12} className="text-white" />}
                  </div>

                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity active:opacity-100">
                    {activeTab === 'available' ? (
                      <button
                        onClick={(e) => { e.stopPropagation(); saveStatus(status); }}
                        className="p-2 bg-success-500 rounded-full text-white active:scale-95"
                      >
                        <Download size={16} />
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); shareStatus(status); }}
                          className="p-2 bg-primary-500 rounded-full text-white active:scale-95"
                        >
                          <Share2 size={16} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteSavedStatus(status); }}
                          className="p-2 bg-danger-500 rounded-full text-white active:scale-95"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
