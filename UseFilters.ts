import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { FilterRecord, FilterType } from '../lib/types';

export function useFilters(userKey: string) {
  const [filters, setFilters] = useState<FilterRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('filter_maintenance')
      .select('*')
      .eq('user_key', userKey)
      .order('created_at', { ascending: true });
    if (data) setFilters(data as FilterRecord[]);
    setLoading(false);
  }, [userKey]);

  useEffect(() => { load(); }, [load]);

  async function addFilter(type: FilterType) {
    const now = new Date();
    const replacement = new Date(now.getTime() + 90 * 24 * 3600 * 1000);
    const payload: Omit<FilterRecord, 'id'> = {
      user_key: userKey,
      filter_type: type,
      last_changed_at: now,
      high_pollution_hours: 0,
      total_hours: 0,
      estimated_replacement_date: replacement,
      notes: '',
    };
    const { error } = await supabase.from('filter_maintenance').insert(payload);
    if (!error) await load();
    return { error };
  }

  async function updatePollutionHours(id: string, highPollutionHours: number, totalHours: number) {
    const { error } = await supabase
      .from('filter_maintenance')
      .update({ high_pollution_hours: highPollutionHours, total_hours: totalHours, updated_at: new Date() })
      .eq('id', id);
    if (!error) await load();
    return { error };
  }

  async function resetFilter(id: string) {
    const now = new Date();
    const replacement = new Date(now.getTime() + 90 * 24 * 3600 * 1000);
    const { error } = await supabase
      .from('filter_maintenance')
      .update({
        last_changed_at: now,
        high_pollution_hours: 0,
        total_hours: 0,
        estimated_replacement_date: replacement,
        updated_at: now,
      })
      .eq('id', id);
    if (!error) await load();
    return { error };
  }

  function getFilterHealth(filter: FilterRecord): number {
    const maxHours = 720;
    const used = filter.total_hours + filter.high_pollution_hours * 2;
    return Math.max(0, Math.round(100 - (used / maxHours) * 100));
  }

  return { filters, loading, addFilter, updatePollutionHours, resetFilter, getFilterHealth };
}
