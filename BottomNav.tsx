import { Activity, BarChart2, Home, Leaf, Wind } from 'lucide-react';

export type NavTab = 'dashboard' | 'forecast' | 'lifestyle' | 'health' | 'smart';

interface Props {
  active: NavTab;
  onChange: (t: NavTab) => void;
  hasInsights?: boolean;
}

const TABS: { key: NavTab; label: string; icon: typeof Home }[] = [
  { key: 'dashboard', label: 'Air', icon: Wind },
  { key: 'forecast', label: 'Forecast', icon: BarChart2 },
  { key: 'lifestyle', label: 'Advisor', icon: Leaf },
  { key: 'health', label: 'Health', icon: Activity },
  { key: 'smart', label: 'Smart', icon: Home },
];

export default function BottomNav({ active, onChange, hasInsights }: Props) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center px-4 pb-4">
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl px-2 py-2 flex">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          const showBadge = key === 'health' && hasInsights;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={`flex-1 flex flex-col items-center gap-1 py-1.5 px-1 rounded-xl transition-all ${
                isActive ? 'bg-sky-500/20' : 'hover:bg-white/5'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                {showBadge && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400" />
                )}
              </div>
              <span className={`text-xs font-medium transition-colors ${isActive ? 'text-sky-400' : 'text-slate-500'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
