import { Bike, BookOpen, Coffee, Dumbbell, MapPin, TreePine, Zap } from 'lucide-react';
import type { BestWindow, ForecastHour, UserProfile } from '../../lib/types';
import { categoryColor, categoryLabel, getCurrentReading } from '../../lib/airQualityService';

interface Props {
  profile: UserProfile;
  bestWindow: BestWindow | null;
  forecast: ForecastHour[];
}

const INDOOR_ALTERNATIVES = [
  { icon: Dumbbell, label: 'Indoor Gym', desc: 'HEPA-filtered air, full equipment', tag: 'Exercise' },
  { icon: BookOpen, label: 'Library', desc: 'Climate-controlled, clean air', tag: 'Focus' },
  { icon: Coffee, label: 'Coffee Shop', desc: 'Air-conditioned, productive environment', tag: 'Work' },
  { icon: TreePine, label: 'Indoor Plant Studio', desc: 'Improved indoor air quality naturally', tag: 'Wellness' },
];

function getActivityAdvice(profile: UserProfile, aqi: number): string[] {
  const advice: string[] = [];
  if (profile.activity_level === 'athlete' || profile.activity_level === 'active') {
    if (aqi > 100) advice.push('Reduce exercise intensity by 50% outdoors — high AQI increases particle intake 3x during intense breathing.');
    if (aqi > 150) advice.push('Move all training indoors. Sustained outdoor exercise at this level risks respiratory inflammation.');
  }
  if (profile.sensitivities.includes('asthma')) {
    if (aqi > 50) advice.push('Keep rescue inhaler accessible. Even moderate AQI can trigger symptoms for asthma sufferers.');
  }
  if (profile.age >= 65 || profile.sensitivities.includes('elderly')) {
    if (aqi > 75) advice.push('Limit outdoor time to under 30 minutes. Plan outdoor errands for your best window.');
  }
  if (profile.sensitivities.includes('heart_condition')) {
    if (aqi > 75) advice.push('Avoid strenuous outdoor activity. Fine particles can stress the cardiovascular system.');
  }
  if (advice.length === 0) {
    if (aqi <= 50) advice.push('Air quality is excellent — great day for any outdoor activity.');
    else if (aqi <= 100) advice.push('Moderate conditions — outdoor exercise is fine, just avoid peak traffic hours.');
    else advice.push('Limit prolonged outdoor exposure. Use the clean air window for any essential outdoor activity.');
  }
  return advice;
}

export default function LifestyleView({ profile, bestWindow, forecast }: Props) {
  const reading = getCurrentReading();
  const isHighAqi = reading.aqi > 100;
  const advice = getActivityAdvice(profile, reading.aqi);

  const todayPlan = forecast.slice(0, 24);
  const morningAqi = Math.round(todayPlan.slice(6, 10).reduce((s, f) => s + f.aqi, 0) / 4);
  const afternoonAqi = Math.round(todayPlan.slice(12, 17).reduce((s, f) => s + f.aqi, 0) / 5);
  const eveningAqi = Math.round(todayPlan.slice(17, 21).reduce((s, f) => s + f.aqi, 0) / 4);

  function dotColor(aqi: number) { return categoryColor(aqi <= 50 ? 'good' : aqi <= 100 ? 'moderate' : 'sensitive'); }

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-amber-400" />
          <h3 className="text-white font-semibold">Daily Strategy</h3>
        </div>
        <div className="space-y-2.5">
          {advice.map((a, i) => (
            <div key={i} className="flex gap-3 bg-white/5 rounded-xl p-3">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
              <p className="text-slate-300 text-sm leading-snug">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {bestWindow && (
        <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-sky-400" />
            <span className="text-sky-400 font-semibold text-sm">Your Clean Air Window</span>
          </div>
          <div className="text-white text-xl font-bold mb-1">
            {bestWindow.start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            {' — '}
            {bestWindow.end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </div>
          <p className="text-slate-400 text-sm">
            Head to the library, go for a run, or tackle outdoor chores during this window. After{' '}
            {bestWindow.end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}, traffic smog will peak.
          </p>
        </div>
      )}

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h3 className="text-white font-semibold mb-3">Time of Day Guide</h3>
        <div className="space-y-3">
          {[
            { label: 'Morning', time: '6 AM – 10 AM', aqi: morningAqi, icon: '🌅' },
            { label: 'Afternoon', time: '12 PM – 5 PM', aqi: afternoonAqi, icon: '☀️' },
            { label: 'Evening', time: '5 PM – 9 PM', aqi: eveningAqi, icon: '🌆' },
          ].map((period) => (
            <div key={period.label} className="flex items-center gap-3">
              <span className="text-xl">{period.icon}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white text-sm font-medium">{period.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-xs">{period.time}</span>
                    <span className="text-white text-sm font-bold">AQI {period.aqi}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, (period.aqi / 200) * 100)}%`, backgroundColor: dotColor(period.aqi) }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isHighAqi && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <h3 className="text-white font-semibold">Plan B — Indoor Alternatives</h3>
          </div>
          <p className="text-slate-400 text-sm mb-3">
            Air quality is hitting{' '}
            <span className="font-semibold" style={{ color: categoryColor(reading.category) }}>
              {categoryLabel(reading.category)}
            </span>
            . Here are indoor options to keep you on track:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {INDOOR_ALTERNATIVES.map((alt) => (
              <div key={alt.label} className="bg-white/5 rounded-xl p-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <alt.icon className="w-4 h-4 text-sky-400" />
                  <span className="text-white text-sm font-semibold">{alt.label}</span>
                </div>
                <p className="text-slate-400 text-xs leading-snug">{alt.desc}</p>
                <span className="text-xs text-sky-400 font-medium">{alt.tag}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Bike className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400 font-semibold text-sm">Commute Tip</span>
        </div>
        <p className="text-slate-300 text-sm leading-snug">
          {reading.aqi > 100
            ? 'Take back-street routes where possible to avoid main road traffic exhaust. Side streets can have 30–40% lower NO₂ levels.'
            : 'Good conditions for cycling or walking your commute today. Bonus: you\'ll arrive more energized.'}
        </p>
      </div>
    </div>
  );
}
