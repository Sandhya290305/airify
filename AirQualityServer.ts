import type { AQICategory, AQIReading, BestWindow, ForecastHour } from './types';

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getBaseAQI(hour: number, dayOffset: number = 0): number {
  const dayBase = 35 + seededRandom(dayOffset * 137.5 + 42) * 30;
  const morningPeak = hour >= 7 && hour <= 9 ? 45 : 0;
  const eveningPeak = hour >= 17 && hour <= 20 ? 50 : 0;
  const nightDip = hour >= 2 && hour <= 5 ? -15 : 0;
  const noonDip = hour >= 12 && hour <= 14 ? -10 : 0;
  const noise = seededRandom(dayOffset * 53 + hour * 17) * 15 - 7;
  return Math.max(10, Math.min(180, dayBase + morningPeak + eveningPeak + nightDip + noonDip + noise));
}

export function aqiToCategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'sensitive';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'very_unhealthy';
  return 'hazardous';
}

export function categoryColor(cat: AQICategory): string {
  const map: Record<AQICategory, string> = {
    good: '#22c55e',
    moderate: '#eab308',
    sensitive: '#f97316',
    unhealthy: '#ef4444',
    very_unhealthy: '#9f1239',
    hazardous: '#7f1d1d',
  };
  return map[cat];
}

export function categoryLabel(cat: AQICategory): string {
  const map: Record<AQICategory, string> = {
    good: 'Good',
    moderate: 'Moderate',
    sensitive: 'Unhealthy for Sensitive Groups',
    unhealthy: 'Unhealthy',
    very_unhealthy: 'Very Unhealthy',
    hazardous: 'Hazardous',
  };
  return map[cat];
}

export function categoryBgClass(cat: AQICategory): string {
  const map: Record<AQICategory, string> = {
    good: 'bg-green-500',
    moderate: 'bg-yellow-500',
    sensitive: 'bg-orange-500',
    unhealthy: 'bg-red-500',
    very_unhealthy: 'bg-rose-800',
    hazardous: 'bg-red-950',
  };
  return map[cat];
}

export function aqiToPollutants(aqi: number, dayOffset: number = 0, hour: number = 12) {
  const factor = aqi / 100;
  const seed = dayOffset * 200 + hour * 7;
  return {
    pm25: Math.max(2, aqi * 0.42 + seededRandom(seed) * 8 - 4),
    pm10: Math.max(5, aqi * 0.68 + seededRandom(seed + 1) * 12 - 6),
    no2: Math.max(3, 25 + aqi * 0.28 * factor + seededRandom(seed + 2) * 10 - 5),
    o3: Math.max(5, 30 + aqi * 0.22 * factor + seededRandom(seed + 3) * 12 - 6),
  };
}

export function getCurrentReading(): AQIReading {
  const now = new Date();
  const hour = now.getHours();
  const dayOffset = Math.floor(now.getTime() / 86400000);
  const aqi = Math.round(getBaseAQI(hour, dayOffset));
  const pollutants = aqiToPollutants(aqi, dayOffset, hour);
  return {
    aqi,
    ...pollutants,
    pm25: Math.round(pollutants.pm25 * 10) / 10,
    pm10: Math.round(pollutants.pm10 * 10) / 10,
    no2: Math.round(pollutants.no2 * 10) / 10,
    o3: Math.round(pollutants.o3 * 10) / 10,
    category: aqiToCategory(aqi),
    timestamp: now,
  };
}

export function get48HourForecast(): ForecastHour[] {
  const forecast: ForecastHour[] = [];
  const now = new Date();
  const baseHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());

  for (let i = 0; i < 48; i++) {
    const ts = new Date(baseHour.getTime() + i * 3600000);
    const h = ts.getHours();
    const dayOffset = Math.floor(ts.getTime() / 86400000);
    const aqi = Math.round(getBaseAQI(h, dayOffset));
    const pollutants = aqiToPollutants(aqi, dayOffset, h);
    const cat = aqiToCategory(aqi);

    let label = '';
    if (h === 0) label = '12 AM';
    else if (h < 12) label = `${h} AM`;
    else if (h === 12) label = '12 PM';
    else label = `${h - 12} PM`;

    forecast.push({
      hour: ts,
      aqi,
      pm25: Math.round(pollutants.pm25 * 10) / 10,
      pm10: Math.round(pollutants.pm10 * 10) / 10,
      no2: Math.round(pollutants.no2 * 10) / 10,
      o3: Math.round(pollutants.o3 * 10) / 10,
      category: cat,
      label,
    });
  }
  return forecast;
}

export function findBestWindow(forecast: ForecastHour[]): BestWindow | null {
  if (forecast.length < 2) return null;
  let bestStart = 0;
  let bestAvg = Infinity;

  for (let i = 0; i < forecast.length - 1; i++) {
    const avg = (forecast[i].aqi + forecast[i + 1].aqi) / 2;
    if (avg < bestAvg) {
      bestAvg = avg;
      bestStart = i;
    }
  }

  return {
    start: forecast[bestStart].hour,
    end: forecast[Math.min(bestStart + 2, forecast.length - 1)].hour,
    avgAqi: Math.round(bestAvg),
    category: aqiToCategory(Math.round(bestAvg)),
  };
}

export function getBlurAmount(aqi: number): number {
  if (aqi <= 50) return 0;
  if (aqi <= 100) return 2;
  if (aqi <= 150) return 5;
  if (aqi <= 200) return 10;
  if (aqi <= 300) return 16;
  return 24;
}

export function getHealthEquivalent(aqi: number) {
  if (aqi <= 50) return { label: 'Mountain Air', description: 'Like breathing clean alpine air — excellent for all activities', icon: '🏔️', color: '#22c55e' };
  if (aqi <= 100) return { label: 'City Park', description: 'Similar to an average city park — fine for most people', icon: '🌳', color: '#84cc16' };
  if (aqi <= 150) return { label: 'Busy Street', description: 'Like standing on a busy street — sensitive individuals should limit time outside', icon: '🚗', color: '#f97316' };
  if (aqi <= 200) return { label: 'Near Highway', description: 'Equivalent to breathing near a highway — visible haze possible', icon: '🛣️', color: '#ef4444' };
  if (aqi <= 300) return { label: 'Wildfire Smoke', description: 'Similar to being near a wildfire — stay indoors with windows closed', icon: '🔥', color: '#9f1239' };
  return { label: 'Industrial Zone', description: 'Hazardous — equivalent to an industrial pollution event', icon: '🏭', color: '#7f1d1d' };
}
