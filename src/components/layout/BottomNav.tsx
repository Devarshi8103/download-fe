import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Youtube, Instagram, MessageCircle, FolderOpen } from 'lucide-react';

const tabs = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/youtube', label: 'YouTube', icon: Youtube },
  { to: '/instagram', label: 'Instagram', icon: Instagram },
  { to: '/whatsapp', label: 'Status', icon: MessageCircle },
  { to: '/gallery', label: 'Gallery', icon: FolderOpen },
];

export const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
      {/* Blur backdrop */}
      <div className="absolute inset-0 bg-surface-900/90 backdrop-blur-xl border-t border-surface-500/20" />

      <div className="relative flex items-center justify-around px-2 h-16">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {({ isActive }) => (
              <div className="relative flex flex-col items-center gap-0.5 py-1 px-3 min-w-[56px]">
                {/* Active glow pill */}
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-primary-500/15 rounded-2xl"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon
                    size={22}
                    className={isActive ? 'text-primary-400' : 'text-white/40'}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                </motion.div>

                <span
                  className={`text-[10px] font-medium ${
                    isActive ? 'text-primary-400' : 'text-white/40'
                  }`}
                >
                  {label}
                </span>

                {/* Active dot */}
                {isActive && (
                  <motion.div
                    layoutId="nav-dot"
                    className="absolute -top-1 w-1 h-1 bg-primary-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
