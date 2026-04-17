import { useState } from 'react';
import { AlertCircle, Car, CheckCircle, Home, Plus, Wind, Zap } from 'lucide-react';
import type { FilterRecord, FilterType } from '../../lib/types';
import type { useFilters } from '../../hooks/useFilters';
import { getCurrentReading } from '../../lib/airQualityService';

type FiltersHook = ReturnType<typeof useFilters>;

interface Props {
  filtersHook: FiltersHook;
}

const FILTER_META: Record<FilterType, { label: string; icon: typeof Car; maxHours: number; replaceNote: string }> = {
  car: { label: 'Cabin Air Filter', icon: Car, maxHours: 720, replaceNote: 'Replace every 15,000–25,000 km or 1 year' },
  ac: { label: 'AC Filter', icon: Wind, maxHours: 600, replaceNote: 'Replace every 90 days' },
  air_purifier: { label: 'Air Purifier Filter', icon: Home, maxHours: 1440, replaceNote: 'Replace every 6–12 months' },
};

function daysSince(date: Date): number {
  return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
}

function FilterCard({ filter, health, onReset }: { filter: FilterRecord; health: number; onReset: () => void }) {
  const meta = FILTER_META[filter.filter_type];
  const Icon = meta.icon;
  const days = daysSince(filter.last_changed_at);
  const needsAttention = health < 30;
  const warning = health < 60;

  return (
    <div className={`border rounded-2xl p-4 transition-all ${
      needsAttention ? 'bg-red-500/10 border-red-500/30' : warning ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/5 border-white/10'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
            needsAttention ? 'bg-red-500/20' : warning ? 'bg-amber-500/20' : 'bg-sky-500/20'
          }`}>
            <Icon className={`w-5 h-5 ${needsAttention ? 'text-red-400' : warning ? 'text-amber-400' : 'text-sky-400'}`} />
          </div>
          <div>
            <div className="text-white text-sm font-semibold">{meta.label}</div>
            <div className="text-slate-500 text-xs">Changed {days} days ago</div>
          </div>
        </div>
        {needsAttention
          ? <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          : <CheckCircle className={`w-5 h-5 flex-shrink-0 ${warning ? 'text-amber-400' : 'text-green-400'}`} />}
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-400">Filter Health</span>
          <span className={`font-bold ${needsAttention ? 'text-red-400' : warning ? 'text-amber-400' : 'text-green-400'}`}>{health}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${health}%`,
              backgroundColor: needsAttention ? '#ef4444' : warning ? '#f59e0b' : '#22c55e',
            }}
          />
        </div>
      </div>

      <p className="text-slate-400 text-xs mb-3 leading-snug">{meta.replaceNote}</p>

      {needsAttention && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-3">
          <p className="text-red-300 text-xs leading-snug">
            Running a clogged filter costs an extra 10–15% in energy. Replacing it now saves money and dramatically improves air quality.
          </p>
        </div>
      )}

      <button
        onClick={onReset}
        className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-sm font-semibold transition-all"
      >
        Mark as Replaced
      </button>
    </div>
  );
}

export default function SmartHomeView({ filtersHook }: Props) {
  const { filters, loading, addFilter, resetFilter, getFilterHealth } = filtersHook;
  const [adding, setAdding] = useState(false);
  const reading = getCurrentReading();

  const indoorIsWorse = reading.aqi <= 60;
  const ventilationAdvice = indoorIsWorse
    ? `Outdoor air is clean (AQI ${reading.aqi}). Open your windows for 15 minutes to flush stale indoor air — this can boost focus by reducing CO₂ buildup.`
    : `Keep windows closed. Outdoor air quality (AQI ${reading.aqi}) is currently worse than typical indoor air. Run your air purifier on high.`;

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className={`border rounded-2xl p-4 ${indoorIsWorse ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
        <div className="flex items-center gap-2 mb-2">
          <Wind className={`w-4 h-4 ${indoorIsWorse ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className={`font-semibold text-sm ${indoorIsWorse ? 'text-emerald-400' : 'text-amber-400'}`}>
            {indoorIsWorse ? 'Fresh Air Alert' : 'Stay Indoor Alert'}
          </span>
        </div>
        <p className="text-slate-300 text-sm leading-snug">{ventilationAdvice}</p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-sky-400" />
          <span className="text-sky-400 font-semibold text-sm">Ventilation Schedule</span>
        </div>
        <div className="space-y-2">
          {[
            { label: 'Morning', time: '6–8 AM', advice: 'Usually cleanest — ideal for ventilating bedroom', good: true },
            { label: 'Midday', time: '12–2 PM', advice: 'Moderate — OK for brief ventilation', good: true },
            { label: 'Evening', time: '5–8 PM', advice: 'Traffic peak — keep windows closed', good: false },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2.5">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.good ? 'bg-green-400' : 'bg-red-400'}`} />
              <div className="flex-1">
                <span className="text-white text-sm font-medium">{s.label} </span>
                <span className="text-slate-500 text-xs">{s.time}</span>
              </div>
              <p className="text-slate-400 text-xs text-right max-w-40 leading-snug">{s.advice}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-semibold">Filter Maintenance</h3>
          <button
            onClick={() => setAdding(true)}
            className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 hover:bg-sky-500/30 transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {adding && (
          <div className="mb-3 bg-white/5 rounded-xl p-3">
            <p className="text-slate-400 text-sm mb-2">Add a filter to track:</p>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(FILTER_META) as FilterType[]).map((type) => (
                <button
                  key={type}
                  onClick={async () => { await addFilter(type); setAdding(false); }}
                  className="px-3 py-2 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-300 text-sm font-medium hover:bg-sky-500/30 transition-all"
                >
                  {FILTER_META[type].label}
                </button>
              ))}
              <button
                onClick={() => setAdding(false)}
                className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-sm hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading && <div className="text-slate-500 text-sm text-center py-4">Loading...</div>}
        {!loading && filters.length === 0 && (
          <div className="text-center py-6">
            <p className="text-slate-500 text-sm">No filters tracked yet.</p>
            <p className="text-slate-600 text-xs mt-1">Tap + to add your car, AC, or air purifier filter.</p>
          </div>
        )}

        <div className="space-y-3">
          {filters.map((filter) => (
            <FilterCard
              key={filter.id}
              filter={filter}
              health={getFilterHealth(filter)}
              onReset={() => filter.id && resetFilter(filter.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
