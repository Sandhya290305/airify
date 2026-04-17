import { useState } from 'react';
import { Activity, Brain, CheckCircle } from 'lucide-react';
import type { SymptomLog } from '../../lib/types';
import type { useSymptoms } from '../../hooks/useSymptoms';
import { getCurrentReading } from '../../lib/airQualityService';
import DailyCheckIn from './DailyCheckIn';
import CorrelationInsights from './CorrelationInsights';

type SymptomsHook = ReturnType<typeof useSymptoms>;

interface Props {
  symptomsHook: SymptomsHook;
}

export default function SymptomsView({ symptomsHook }: Props) {
  const { logs, loading, todayLogged, logSymptom, getInsights } = symptomsHook;
  const [tab, setTab] = useState<'checkin' | 'insights' | 'history'>('checkin');

  const insights = getInsights();
  const reading = getCurrentReading();

  async function handleSubmit(log: Omit<SymptomLog, 'user_key' | 'id'>) {
    await logSymptom({
      ...log,
      aqi_at_time: reading.aqi,
      pm25_at_time: reading.pm25,
      no2_at_time: reading.no2,
      o3_at_time: reading.o3,
    });
  }

  const recentLogs = logs.slice(0, 14);

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex gap-1 bg-white/5 rounded-xl p-1">
        {[
          { key: 'checkin', label: 'Check-in', icon: Activity },
          { key: 'insights', label: `Insights${insights.length > 0 ? ` (${insights.length})` : ''}`, icon: Brain },
          { key: 'history', label: 'History', icon: CheckCircle },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === key ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'checkin' && (
        <DailyCheckIn
          todayLogged={todayLogged}
          currentAqi={reading.aqi}
          onSubmit={handleSubmit}
        />
      )}

      {tab === 'insights' && (
        <CorrelationInsights insights={insights} logCount={logs.length} />
      )}

      {tab === 'history' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="text-white font-semibold mb-3">Recent Check-ins</h3>
          {loading && <div className="text-slate-500 text-sm text-center py-4">Loading...</div>}
          {!loading && recentLogs.length === 0 && (
            <div className="text-slate-500 text-sm text-center py-8">
              No check-ins yet. Start logging daily to unlock insights.
            </div>
          )}
          <div className="space-y-2">
            {recentLogs.map((log, i) => (
              <div key={log.id ?? i} className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-3">
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">
                    {new Date(log.logged_at!).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                  <div className="flex gap-2 mt-1">
                    <span className="text-slate-400 text-xs">Energy: {log.energy_level}/5</span>
                    <span className="text-slate-400 text-xs">Breathing: {log.breathing_quality}/5</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white text-sm font-bold">AQI {log.aqi_at_time}</div>
                  <div className="flex gap-1 mt-1 justify-end">
                    {log.throat_irritation && <span className="text-orange-400 text-xs">Throat</span>}
                    {log.eye_irritation && <span className="text-yellow-400 text-xs">Eyes</span>}
                    {log.headache && <span className="text-red-400 text-xs">Head</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
