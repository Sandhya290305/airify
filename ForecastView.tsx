import { useState } from 'react';
import { Clock, TrendingDown, TrendingUp } from 'lucide-react';
import type { BestWindow, ForecastHour } from '../../lib/types';
import { categoryColor, categoryLabel } from '../../lib/airQualityService';

interface Props {
  forecast: ForecastHour[];
  bestWindow: BestWindow | null;
}

export default function ForecastView({ forecast, bestWindow }: Props) {
  const [tab, setTab] = useState<'24h' | '48h'>('24h');
  const shown = tab === '24h' ? forecast.slice(0, 24) : forecast;

  const maxAqi = Math.max(...shown.map((f) => f.aqi));
  const minAqi = Math.min(...shown.map((f) => f.aqi));

  function formatHour(d: Date) {
    const h = d.getHours();
    if (h === 0) return '12A';
    if (h === 12) return '12P';
    return h < 12 ? `${h}A` : `${h - 12}P`;
  }

  return (
    <div className="flex flex-col gap-4 pb-24">
      {bestWindow && (
        <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-sky-400" />
            <span className="text-sky-400 font-semibold text-sm">Best Clean Air Window Today</span>
          </div>
          <div className="text-white text-2xl font-bold mb-1">
            {bestWindow.start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            {' — '}
            {bestWindow.end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </div>
          <div className="flex items-center gap-2">
            <div
              className="inline-block px-2.5 py-1 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: categoryColor(bestWindow.category) }}
            >
              AQI {bestWindow.avgAqi} · {categoryLabel(bestWindow.category)}
            </div>
          </div>
          <p className="text-slate-400 text-xs mt-2 leading-snug">
            Ideal for outdoor runs, cycling, or fresh air breaks. Air quality will peak after this window.
          </p>
        </div>
      )}

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">AQI Forecast</h3>
          <div className="flex gap-1 bg-white/5 rounded-xl p-1">
            {(['24h', '48h'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  tab === t ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="relative" style={{ height: 120 }}>
          <svg viewBox={`0 0 ${shown.length * 20} 100`} className="w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {shown.map((f, i) => {
              const x = i * 20 + 10;
              const range = maxAqi - minAqi || 1;
              const y = 10 + ((maxAqi - f.aqi) / range) * 75;
              return (
                <circle
                  key={i}
                  cx={x} cy={y} r={3}
                  fill={categoryColor(f.category)}
                  opacity={0.9}
                />
              );
            })}
            <polyline
              points={shown.map((f, i) => {
                const x = i * 20 + 10;
                const range = maxAqi - minAqi || 1;
                const y = 10 + ((maxAqi - f.aqi) / range) * 75;
                return `${x},${y}`;
              }).join(' ')}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.6}
            />
          </svg>
        </div>

        <div className="flex items-center justify-between text-slate-500 text-xs mt-1">
          <div className="flex items-center gap-1">
            <TrendingDown className="w-3 h-3" />
            <span>Min {minAqi}</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Max {maxAqi}</span>
          </div>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h3 className="text-white font-semibold mb-3">Hourly Breakdown</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {shown.map((f, i) => {
            const isNow = i === 0;
            const isBest = bestWindow && f.hour.getTime() >= bestWindow.start.getTime() && f.hour.getTime() < bestWindow.end.getTime();
            return (
              <div
                key={i}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                  isBest ? 'bg-sky-500/10 border border-sky-500/30' : 'hover:bg-white/5'
                }`}
              >
                <div className="w-10 text-slate-400 text-xs font-medium">{isNow ? 'Now' : formatHour(f.hour)}</div>
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: categoryColor(f.category) }}
                />
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(f.aqi / 200) * 100}%`, backgroundColor: categoryColor(f.category) }}
                  />
                </div>
                <div className="text-white text-sm font-bold w-8 text-right">{f.aqi}</div>
                {isBest && <span className="text-sky-400 text-xs font-semibold">Best</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}