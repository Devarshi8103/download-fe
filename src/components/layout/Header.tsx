import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Settings } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showSettings?: boolean;
  rightElement?: ReactNode;
}

export const Header = ({
  title,
  subtitle,
  showBack = false,
  showSettings = false,
  rightElement,
}: HeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between mb-6 pt-2">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-surface-700/60 border border-surface-500/30 text-white/70 hover:text-white transition-colors active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-xs text-white/40 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {rightElement}
        {showSettings && (
          <button
            onClick={() => navigate('/settings')}
            className="p-2 rounded-xl bg-surface-700/60 border border-surface-500/30 text-white/70 hover:text-white transition-colors active:scale-95"
          >
            <Settings size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
