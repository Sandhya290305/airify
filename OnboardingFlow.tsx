import { useState } from 'react';
import type { ActivityLevel, Sensitivity, UserProfile } from '../../lib/types';
import { Wind } from 'lucide-react';

interface Props {
  onComplete: (profile: Omit<UserProfile, 'user_key'>) => void;
}

const ACTIVITIES: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Mostly indoors, desk work' },
  { value: 'light', label: 'Light', desc: 'Occasional walks, light exercise' },
  { value: 'moderate', label: 'Moderate', desc: 'Regular outdoor activity' },
  { value: 'active', label: 'Active', desc: 'Daily runs, cycling, sports' },
  { value: 'athlete', label: 'Athlete', desc: 'Intense outdoor training' },
];

const SENSITIVITIES: { value: Sensitivity; label: string; icon: string }[] = [
  { value: 'asthma', label: 'Asthma', icon: '🫁' },
  { value: 'allergies', label: 'Seasonal Allergies', icon: '🌼' },
  { value: 'heart_condition', label: 'Heart Condition', icon: '❤️' },
  { value: 'dust_allergy', label: 'Dust Allergy', icon: '🌫️' },
  { value: 'smoker', label: 'Smoker', icon: '🚬' },
  { value: 'elderly', label: '65+ Years', icon: '👴' },
  { value: 'child', label: 'Child Under 12', icon: '👧' },
  { value: 'pregnancy', label: 'Pregnancy', icon: '🤰' },
];

const CITIES = [
  { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lon: 77.5946 },
  { name: 'Hyderabad', lat: 17.3850, lon: 78.4867 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
  { name: 'Pune', lat: 18.5204, lon: 73.8567 },
  { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
  { name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
  { name: 'Lucknow', lat: 26.8467, lon: 80.9462 },
  { name: 'Kanpur', lat: 26.4499, lon: 80.3319 },
  { name: 'Nagpur', lat: 21.1458, lon: 79.0882 },
  { name: 'Indore', lat: 22.7196, lon: 75.8577 },
  { name: 'Bhopal', lat: 23.2599, lon: 77.4126 },
  { name: 'Patna', lat: 25.5941, lon: 85.1376 },
  { name: 'Vadodara', lat: 22.3072, lon: 73.1812 },
  { name: 'Surat', lat: 21.1702, lon: 72.8311 },
  { name: 'Chandigarh', lat: 30.7333, lon: 76.7794 },
  { name: 'Coimbatore', lat: 11.0168, lon: 76.9558 },
  { name: 'Visakhapatnam', lat: 17.6868, lon: 83.2185 },
];

export default function OnboardingFlow({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [age, setAge] = useState(30);
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [sensitivities, setSensitivities] = useState<Sensitivity[]>([]);
  const [city, setCity] = useState(CITIES[0]);

  function toggleSensitivity(s: Sensitivity) {
    setSensitivities((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  function handleFinish() {
    onComplete({ age, activity_level: activity, sensitivities, city: city.name, lat: city.lat, lon: city.lon });
  }

  const steps = [
    <div key="welcome" className="flex flex-col items-center text-center space-y-6">
      <div className="w-20 h-20 rounded-full bg-sky-500/20 flex items-center justify-center">
        <Wind className="w-10 h-10 text-sky-400" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">AirLife Companion</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Your personal air quality assistant. We'll craft a health strategy tailored specifically to you.
        </p>
      </div>
      <div className="w-full space-y-3 text-left">
        {['Real-time hyper-local air quality', 'Daily clean-air windows for your schedule', 'Symptom correlation insights', 'Smart home & filter coaching'].map((f) => (
          <div key={f} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3">
            <div className="w-2 h-2 rounded-full bg-sky-400 flex-shrink-0" />
            <span className="text-slate-300 text-sm">{f}</span>
          </div>
        ))}
      </div>
    </div>,

    <div key="age" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">How old are you?</h2>
        <p className="text-slate-400">Age affects air quality thresholds and risk levels.</p>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="text-7xl font-black text-sky-400">{age}</div>
        <input
          type="range" min={5} max={90} value={age}
          onChange={(e) => setAge(+e.target.value)}
          className="w-full accent-sky-500 h-2 rounded-full"
        />
        <div className="flex justify-between w-full text-slate-500 text-sm">
          <span>5</span><span>90</span>
        </div>
      </div>
    </div>,

    <div key="activity" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Activity Level</h2>
        <p className="text-slate-400">How active are you outdoors on a typical day?</p>
      </div>
      <div className="space-y-3">
        {ACTIVITIES.map((a) => (
          <button
            key={a.value}
            onClick={() => setActivity(a.value)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
              activity === a.value
                ? 'border-sky-500 bg-sky-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
            }`}
          >
            <span className="font-medium">{a.label}</span>
            <span className="text-sm text-slate-400">{a.desc}</span>
          </button>
        ))}
      </div>
    </div>,

    <div key="sensitivities" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Health Profile</h2>
        <p className="text-slate-400">Select any conditions that apply. This helps us personalize your safety thresholds.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {SENSITIVITIES.map((s) => (
          <button
            key={s.value}
            onClick={() => toggleSensitivity(s.value)}
            className={`flex flex-col items-center gap-2 px-3 py-4 rounded-xl border transition-all ${
              sensitivities.includes(s.value)
                ? 'border-sky-500 bg-sky-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
            }`}
          >
            <span className="text-2xl">{s.icon}</span>
            <span className="text-xs font-medium text-center leading-tight">{s.label}</span>
          </button>
        ))}
      </div>
    </div>,

    <div key="location" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Your City</h2>
        <p className="text-slate-400">We'll use this for hyper-local air quality data.</p>
      </div>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {CITIES.map((c) => (
          <button
            key={c.name}
            onClick={() => setCity(c)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
              city.name === c.name
                ? 'border-sky-500 bg-sky-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${city.name === c.name ? 'bg-sky-400' : 'bg-white/20'}`} />
            <span className="font-medium">{c.name}</span>
          </button>
        ))}
      </div>
    </div>,
  ];

  const isLast = step === steps.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex gap-1.5 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? 'bg-sky-500' : 'bg-white/10'}`} />
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 mb-6">
          {steps[step]}
        </div>

        <div className="flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-slate-300 font-semibold hover:bg-white/10 transition-all"
            >
              Back
            </button>
          )}
          <button
            onClick={() => (isLast ? handleFinish() : setStep(step + 1))}
            className="flex-1 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold transition-all shadow-lg shadow-sky-500/20"
          >
            {step === 0 ? 'Get Started' : isLast ? 'Enter AirLife' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
