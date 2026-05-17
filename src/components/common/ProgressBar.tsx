import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number; // 0–100
  className?: string;
  showLabel?: boolean;
  color?: 'primary' | 'success' | 'warning';
}

const colorMap = {
  primary: 'from-primary-500 to-accent-500',
  success: 'from-success-400 to-success-500',
  warning: 'from-warning-400 to-warning-500',
};

export const ProgressBar = ({
  progress,
  className = '',
  showLabel = true,
  color = 'primary',
}: ProgressBarProps) => {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-white/50">Downloading...</span>
          <span className="text-xs font-semibold text-primary-400">{clamped.toFixed(0)}%</span>
        </div>
      )}
      <div className="progress-track">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${colorMap[color]}`}
          style={{ boxShadow: '0 0 8px rgba(14,165,233,0.5)' }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};
