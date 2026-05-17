import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Youtube, Instagram, MessageCircle, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { useDownloadStore } from '../../store/downloadStore';

const platformCards = [
  {
    to: '/youtube',
    label: 'YouTube',
    subtitle: 'Download videos & shorts',
    icon: Youtube,
    gradient: 'from-red-600 to-red-800',
    glow: 'rgba(239,68,68,0.3)',
    iconColor: 'text-red-400',
  },
  {
    to: '/instagram',
    label: 'Instagram',
    subtitle: 'Reels, posts & videos',
    icon: Instagram,
    gradient: 'from-pink-600 via-purple-600 to-orange-500',
    glow: 'rgba(236,72,153,0.3)',
    iconColor: 'text-pink-400',
  },
  {
    to: '/whatsapp',
    label: 'WhatsApp',
    subtitle: 'Save statuses locally',
    icon: MessageCircle,
    gradient: 'from-green-600 to-teal-700',
    glow: 'rgba(34,197,94,0.3)',
    iconColor: 'text-green-400',
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export const HomePage = () => {
  const navigate = useNavigate();
  const { downloads, getStats } = useDownloadStore();

  const stats = getStats();

  const recentDownloads = downloads.slice(0, 3);
  const completed = stats?.completed ?? 0;
  const inProgress = stats?.inProgress ?? 0;

  return (
    <div className="page-container">
      <Header
        title="MediaSaver"
        subtitle="Download anything, anywhere"
        showSettings
      />

      {/* Stats row */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-3 gap-3 mb-6"
      >
        {[
          { label: 'Total', value: stats?.total ?? 0, icon: TrendingUp, color: 'text-primary-400' },
          { label: 'Done', value: completed, icon: CheckCircle, color: 'text-success-400' },
          { label: 'Active', value: inProgress, icon: Clock, color: 'text-warning-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <motion.div key={label} variants={itemVariants} className="glass-card p-3 text-center">
            <Icon size={18} className={`${color} mx-auto mb-1`} />
            <p className="text-lg font-bold text-white">{value}</p>
            <p className="text-[10px] text-white/40 font-medium">{label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Platform cards */}
      <p className="section-title">Download From</p>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-3 mb-6"
      >
        {platformCards.map(({ to, label, subtitle, icon: Icon, gradient, glow, iconColor }) => (
          <motion.button
            key={to}
            variants={itemVariants}
            onClick={() => navigate(to)}
            className="w-full glass-card p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
            whileTap={{ scale: 0.97 }}
          >
            {/* Icon orb */}
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}
              style={{ boxShadow: `0 4px 20px ${glow}` }}
            >
              <Icon size={28} className="text-white" />
            </div>

            <div className="flex-1">
              <p className="font-bold text-white text-base">{label}</p>
              <p className="text-xs text-white/50 mt-0.5">{subtitle}</p>
            </div>

            <div className={`text-xs font-semibold ${iconColor} bg-white/5 px-2 py-1 rounded-lg`}>
              Open →
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Recent downloads */}
      {recentDownloads.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="section-title mb-0">Recent</p>
            <button
              onClick={() => navigate('/gallery')}
              className="text-xs text-primary-400 font-semibold"
            >
              See all →
            </button>
          </div>
          <div className="space-y-2">
            {recentDownloads.map((dl) => (
              <motion.div
                key={dl.downloadId}
                variants={itemVariants}
                className="glass-card p-3 flex gap-3 items-center cursor-pointer"
                onClick={() => navigate(`/preview/${dl.downloadId}`)}
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-600 flex-shrink-0">
                  {dl.thumbnail ? (
                    <img src={dl.thumbnail} alt={dl.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                      <CheckCircle size={16} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white line-clamp-1">{dl.title}</p>
                  <p className="text-xs text-white/40 capitalize">{dl.platform}</p>
                </div>
                <CheckCircle size={14} className="text-success-400 flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
