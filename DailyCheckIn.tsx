import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import type { SymptomLog } from '../../lib/types';

interface Props {
  todayLogged: boolean;
  currentAqi: number;
  onSubmit: (log: Omit<SymptomLog, 'user_key' | 'id'>) => Promise<void>;
}

const ENERGY_LABELS = ['', 'Very Low', 'Low', 'Normal', 'Good', 'Excellent'];
const BREATH_LABELS = ['', 'Very Difficult', 'Difficult', 'Normal', 'Easy', 'Excellent'];

export default function DailyCheckIn({ todayLogged, currentAqi, onSubmit }: Props) {
  const [energy, setEnergy] = useState(3);
  const [breathing, setBreathing] = useState(3);
  const [eyeIrritation, setEyeIrritation] = useState(false);
  const [headache, setHeadache] = useState(false);
  const [throatIrritation, setThroatIrritation] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    await onSubmit({
      logged_at: new Date(),
      energy_level: energy,
      breathing_quality: breathing,
      eye_irritation: eyeIrritation,
      headache: headache,
      throat_irritation: throatIrritation,
      notes,
      aqi_at_time: currentAqi,
      pm25_at_time: 0,
      no2_at_time: 0,
      o3_at_time: 0,
    });
    setDone(true);
    setSubmitting(false);
  }

  if (done || todayLogged) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
        <CheckCircle className="w-12 h-12 text-green-400" />
        <h3 className="text-white font-semibold text-lg">Today's check-in complete</h3>
        <p className="text-slate-400 text-sm">
          We're building your personal air quality health profile. Come back tomorrow to keep the streak going.
        </p>
        <div className="bg-white/5 rounded-xl px-4 py-2 text-sky-400 text-sm font-medium">
          Current AQI: {currentAqi}
        </div>
      </div>
    );
  }

  function RatingRow({ label, value, onChange, labels }: { label: string; value: number; onChange: (v: number) => void; labels: string[] }) {
    return (
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-white text-sm font-medium">{label}</span>
          <span className="text-sky-400 text-xs font-semibold">{labels[value]}</span>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => onChange(n)}
              className={`flex-1 h-10 rounded-xl text-sm font-bold transition-all ${
                value === n
                  ? 'bg-sky-500 text-white'
                  : value > n
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'bg-white/5 text-slate-500 border border-white/10 hover:border-white/30'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
    return (
      <button
        onClick={() => onChange(!value)}
        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
          value
            ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-5">
      <div>
        <h3 className="text-white font-semibold mb-1">Daily Check-in</h3>
        <p className="text-slate-400 text-sm">A 30-second snapshot to build your personal health intelligence.</p>
      </div>

      <RatingRow label="Energy Levels" value={energy} onChange={setEnergy} labels={ENERGY_LABELS} />
      <RatingRow label="Breathing Quality" value={breathing} onChange={setBreathing} labels={BREATH_LABELS} />

      <div>
        <p className="text-white text-sm font-medium mb-2">Any symptoms today?</p>
        <div className="flex flex-wrap gap-2">
          <Toggle label="Eye Irritation" value={eyeIrritation} onChange={setEyeIrritation} />
          <Toggle label="Headache" value={headache} onChange={setHeadache} />
          <Toggle label="Throat Irritation" value={throatIrritation} onChange={setThroatIrritation} />
        </div>
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any notes? (optional)"
        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-slate-300 text-sm resize-none placeholder-slate-600 focus:outline-none focus:border-sky-500/50 transition-all"
        rows={2}
      />

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-bold transition-all shadow-lg shadow-sky-500/20"
      >
        {submitting ? 'Saving...' : 'Log Today\'s Check-in'}
      </button>
    </div>
  );
}
