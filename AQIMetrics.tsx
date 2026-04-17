import type { AQIReading } from '../../lib/types';

interface Props {
  reading: AQIReading;
}

interface Metric {
  label: string;
  value: number;
  unit: string;
  max: number;
  color: string;
  description: string;
}

function getMetricColor(value: number, max: number): string {
  const ratio = value / max;
  if (ratio < 0.3) return '#22c55e';
  if (ratio < 0.6) return '#eab308';
  if (ratio < 0.8) return '#f97316';
  return '#ef4444';
}

export default function AQIMetrics({ reading }: Props) {
  const metrics: Metric[] = [
    { label: 'PM2.5', value: reading.pm25, unit: 'μg/m³', max: 75, color: getMetricColor(reading.pm25, 75), description: 'Fine particulate matter' },
    { label: 'PM10', value: reading.pm10, unit: 'μg/m³', max: 150, color: getMetricColor(reading.pm10, 150), description: 'Coarse particulate matter' },
    { label: 'NO₂', value: reading.no2, unit: 'μg/m³', max: 200, color: getMetricColor(reading.no2, 200), description: 'Nitrogen dioxide' },
    { label: 'O₃', value: reading.o3, unit: 'μg/m³', max: 180, color: getMetricColor(reading.o3, 180), description: 'Ozone' },
  ];

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <h3 className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-4">Pollutants</h3>
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white/5 rounded-xl p-3">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-white font-bold text-sm">{m.label}</span>
              <span className="text-white font-semibold text-sm">{m.value.toFixed(1)}</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (m.value / m.max) * 100)}%`, backgroundColor: m.color }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-xs">{m.description}</span>
              <span className="text-slate-400 text-xs">{m.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
