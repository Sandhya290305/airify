import { Settings, Wind } from 'lucide-react';
import type { NavTab } from './BottomNav';

const TITLES: Record<NavTab, string> = {
  dashboard: 'Air Quality',
  forecast: '48-Hour Forecast',
  lifestyle: 'Daily Advisor',
  health: 'Health Tracker',
  smart: 'Smart Home',
};

interface Props {
  tab: NavTab;
  onSettings?: () => void;
}

export default function Header({ tab, onSettings }: Props) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-sky-500/20 flex items-center justify-center">
          <Wind className="w-4 h-4 text-sky-400" />
        </div>
        <div>
          <div className="text-white font-bold text-lg leading-none">{TITLES[tab]}</div>
          <div className="text-slate-500 text-xs">AirLife Companion</div>
        </div>
      </div>
      {onSettings && (
        <button
          onClick={onSettings}
          className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-all"
        >
          <Settings className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
