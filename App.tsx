import { useCallback, useState } from 'react';
import type { BestWindow, ForecastHour, UserProfile } from './lib/types';
import { useProfile } from './hooks/useProfile';
import { useSymptoms } from './hooks/useSymptoms';
import { useFilters } from './hooks/useFilters';
import OnboardingFlow from './components/onboarding/OnboardingFlow';
import Dashboard from './components/dashboard/Dashboard';
import ForecastView from './components/forecast/ForecastView';
import LifestyleView from './components/lifestyle/LifestyleView';
import SymptomsView from './components/symptoms/SymptomsView';
import SmartHomeView from './components/smarthome/SmartHomeView';
import BottomNav, { type NavTab } from './components/layout/BottomNav';
import Header from './components/layout/Header';

export default function App() {
  const { profile, loading, saveProfile, userKey } = useProfile();
  const symptomsHook = useSymptoms(userKey);
  const filtersHook = useFilters(userKey);
  const [tab, setTab] = useState<NavTab>('dashboard');
  const [bestWindow, setBestWindow] = useState<BestWindow | null>(null);
  const [forecast, setForecast] = useState<ForecastHour[]>([]);

  const handleBestWindow = useCallback((w: BestWindow) => setBestWindow(w), []);
  const handleForecast = useCallback((f: ForecastHour[]) => setForecast(f), []);

  async function handleOnboardingComplete(p: Omit<UserProfile, 'user_key'>) {
    await saveProfile(p);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
          <p className="text-slate-500 text-sm">Loading AirLife...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  const insights = symptomsHook.getInsights();

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-md mx-auto px-4 pt-12 pb-4">
        <Header tab={tab} />

        {tab === 'dashboard' && (
          <Dashboard
            profile={profile}
            onBestWindow={handleBestWindow}
            onForecastReady={handleForecast}
          />
        )}

        {tab === 'forecast' && (
          <ForecastView forecast={forecast} bestWindow={bestWindow} />
        )}

        {tab === 'lifestyle' && (
          <LifestyleView
            profile={profile}
            bestWindow={bestWindow}
            forecast={forecast}
          />
        )}

        {tab === 'health' && (
          <SymptomsView symptomsHook={symptomsHook} />
        )}

        {tab === 'smart' && (
          <SmartHomeView filtersHook={filtersHook} />
        )}
      </div>

      <BottomNav
        active={tab}
        onChange={setTab}
        hasInsights={insights.length > 0}
      />
    </div>
  );
}
