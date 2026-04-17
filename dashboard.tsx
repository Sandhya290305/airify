import { useState, useEffect } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import type { AQIReading, BestWindow, ForecastHour, UserProfile } from '../../lib/types';
import {
  getCurrentReading,
  get48HourForecast,
  findBestWindow,
  categoryLabel,
  categoryColor,
  getBlurAmount,
  getHealthEquivalent,
} from '../../lib/airQualityService';
import AQIMetrics from './AQIMetrics';
import VisibilityBg from './VisibilityBg';
import HealthEquivalentCard from './HealthEquivalentCard';

interface Props {
  profile: UserProfile;
  onBestWindow?: (w: BestWindow) => void;
  onForecastReady?: (f: ForecastHour[]) => void;
}

export default function Dashboard({ profile, onBestWindow, onForecastReady }: Props) {
  const [reading, setReading] = useState<AQIReading>(getCurrentReading());
  const [wiped, setWiped] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const forecast = get48HourForecast();
    const window = findBestWindow(forecast);
    if (window) onBestWindow?.(window);
    onForecastReady?.(forecast);
  }, [onBestWindow, onForecastReady]);

  function refresh() {
    setRefreshing(true);
    setTimeout(() => {
      setReading(getCurrentReading());
      setRefreshing(false);
    }, 800);
  }

  const blur = getBlurAmount(reading.aqi);
  const equiv = getHealthEquivalent(reading.aqi);
  const color = categoryColor(reading.category);

  const riskLevel = reading.aqi <= 50 ? 'Low Risk' : reading.aqi <= 100 ? 'Moderate Risk' : reading.aqi <= 150 ? 'Elevated Risk' : 'High Risk';

  const sensitivityWarning = profile.sensitivities.length > 0 && reading.aqi > 50
    ? `Sensitive profile detected — thresholds are lower for you.`
    : null;

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="relative rounded-3xl overflow-hidden" style={{ minHeight: 280 }}>
        <VisibilityBg blur={wiped ? 0 : blur} />
        <div className="relative z-10 p-6 flex flex-col justify-between" style={{ minHeight: 280 }}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-white/80 text-sm mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{profile.city}</span>
              </div>
              <div className="text-white/60 text-xs">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </div>
            </div>
            <button
              onClick={refresh}
              className={`w-9 h-9 rounded-full bg-white/10 backdrop-blur flex items-center justify-center transition-all hover:bg-white/20 ${refreshing ? 'animate-spin' : ''}`}
            >
              <RefreshCw className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="text-center">
            <div className="text-8xl font-black text-white drop-shadow-lg leading-none mb-2">{reading.aqi}</div>
            <div className="text-white/80 text-lg font-semibold mb-1">AQI</div>
            <div
              className="inline-block px-4 py-1.5 rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: color + 'cc' }}
            >
              {categoryLabel(reading.category)}
            </div>
          </div>

          <div className="flex justify-between items-end">
            <div className="text-white/70 text-xs font-medium">{riskLevel}</div>
            {blur > 0 && (
              <button
                onPointerDown={() => setWiped(true)}
                onPointerUp={() => setWiped(false)}
                onPointerLeave={() => setWiped(false)}
                className="text-white/60 text-xs border border-white/30 rounded-full px-3 py-1 hover:bg-white/10 transition select-none"
              >
                Hold to clear view
              </button>
            )}
          </div>
        </div>
      </div>

      {sensitivityWarning && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 text-amber-300 text-sm flex items-center gap-2">
          <span>⚠</span>
          <span>{sensitivityWarning}</span>
        </div>
      )}

      <HealthEquivalentCard equiv={equiv} />
      <AQIMetrics reading={reading} />
    </div>
  );
}