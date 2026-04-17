import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { CorrelationInsight, SymptomLog } from '../lib/types';

export function useSymptoms(userKey: string) {
  const [logs, setLogs] = useState<SymptomLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayLogged, setTodayLogged] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('symptom_logs')
      .select('*')
      .eq('user_key', userKey)
      .order('logged_at', { ascending: false })
      .limit(60);
    if (data) {
      setLogs(data as SymptomLog[]);
      const today = new Date().toDateString();
      setTodayLogged(
        data.some((l) => new Date(l.logged_at!).toDateString() === today)
      );
    }
    setLoading(false);
  }, [userKey]);

  useEffect(() => { load(); }, [load]);

  async function logSymptom(log: Omit<SymptomLog, 'user_key' | 'id'>) {
    const payload = { ...log, user_key: userKey };
    const { error } = await supabase.from('symptom_logs').insert(payload);
    if (!error) await load();
    return { error };
  }

  function getInsights(): CorrelationInsight[] {
    if (logs.length < 7) return [];
    const insights: CorrelationInsight[] = [];

    const avgBreathe = logs.reduce((s, l) => s + l.breathing_quality, 0) / logs.length;
    const highNo2Days = logs.filter((l) => l.no2_at_time > 40);
    const lowBreatheHighNo2 = highNo2Days.filter((l) => l.breathing_quality <= 2);

    if (highNo2Days.length >= 3 && lowBreatheHighNo2.length / highNo2Days.length > 0.5) {
      insights.push({
        pollutant: 'NO₂',
        symptom: 'Breathing Difficulty',
        threshold: 40,
        correlation: Math.round((lowBreatheHighNo2.length / highNo2Days.length) * 100),
        message: `Your breathing difficulty increases on days when NO₂ exceeds 40 μg/m³.`,
        recommendation: 'Try taking quieter back-street routes to reduce your NO₂ exposure.',
      });
    }

    const highO3Days = logs.filter((l) => l.o3_at_time > 50);
    const throatHighO3 = highO3Days.filter((l) => l.throat_irritation);
    if (highO3Days.length >= 3 && throatHighO3.length / highO3Days.length > 0.5) {
      insights.push({
        pollutant: 'O₃',
        symptom: 'Throat Irritation',
        threshold: 50,
        correlation: Math.round((throatHighO3.length / highO3Days.length) * 100),
        message: `Throat irritation is ${Math.round((throatHighO3.length / highO3Days.length) * 100)}% more likely when O₃ is above 50 μg/m³.`,
        recommendation: 'Prioritize Vitamin C-rich foods on high-ozone days to reduce inflammation.',
      });
    }

    const highAqiDays = logs.filter((l) => l.aqi_at_time > 100);
    const lowEnergyHighAqi = highAqiDays.filter((l) => l.energy_level <= 2);
    if (highAqiDays.length >= 3 && lowEnergyHighAqi.length / highAqiDays.length > 0.4) {
      insights.push({
        pollutant: 'PM2.5',
        symptom: 'Low Energy',
        threshold: 100,
        correlation: Math.round((lowEnergyHighAqi.length / highAqiDays.length) * 100),
        message: `Your energy levels tend to drop significantly when AQI exceeds 100.`,
        recommendation: 'Schedule demanding tasks for lower-AQI morning hours when possible.',
      });
    }

    const _ = avgBreathe;
    return insights;
  }

  return { logs, loading, todayLogged, logSymptom, getInsights };
}
