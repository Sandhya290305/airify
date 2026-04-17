import { Brain, TrendingUp } from 'lucide-react';
import type { CorrelationInsight } from '../../lib/types';

interface Props {
  insights: CorrelationInsight[];
  logCount: number;
}

export default function CorrelationInsights({ insights, logCount }: Props) {
  const needed = 7;
  const progress = Math.min(100, (logCount / needed) * 100);

  if (logCount < needed) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center gap-4 text-center">
        <Brain className="w-10 h-10 text-sky-400" />
        <div>
          <h3 className="text-white font-semibold mb-1">Building Your Health Intelligence</h3>
          <p className="text-slate-400 text-sm leading-snug">
            Log your daily check-ins for {needed - logCount} more day{needed - logCount !== 1 ? 's' : ''} to unlock personalized correlations between air quality and how you feel.
          </p>
        </div>
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>{logCount} of {needed} days</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center gap-3 text-center">
        <TrendingUp className="w-10 h-10 text-green-400" />
        <div>
          <h3 className="text-white font-semibold mb-1">All Clear</h3>
          <p className="text-slate-400 text-sm leading-snug">
            No strong correlations detected between your symptoms and current pollutant levels. You appear well-adapted to your air environment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="w-4 h-4 text-amber-400" />
          <span className="text-amber-400 font-semibold text-sm">Aha! Moment</span>
        </div>
        <p className="text-slate-300 text-sm leading-snug">
          After analyzing your check-ins, I've found patterns between your symptoms and local air quality.
        </p>
      </div>

      {insights.map((insight, i) => (
        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-white font-semibold text-sm">{insight.pollutant} — {insight.symptom}</div>
              <div className="text-slate-400 text-xs mt-0.5">{insight.correlation}% correlation detected</div>
            </div>
            <div className="bg-orange-500/20 border border-orange-500/30 rounded-xl px-2 py-1 text-orange-400 text-xs font-bold flex-shrink-0">
              {insight.correlation}%
            </div>
          </div>

          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-orange-400 rounded-full"
              style={{ width: `${insight.correlation}%` }}
            />
          </div>

          <p className="text-slate-300 text-sm leading-snug">{insight.message}</p>

          <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3">
            <p className="text-sky-300 text-xs leading-snug">
              <span className="font-semibold">Recommendation: </span>{insight.recommendation}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
