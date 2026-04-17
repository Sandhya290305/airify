import { useEffect, useState } from 'react';
import { supabase, getUserKey } from '../lib/supabase';
import type { UserProfile } from '../lib/types';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const userKey = getUserKey();

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_key', userKey)
        .maybeSingle();
      if (data) {
        setProfile(data as UserProfile);
      }
      setLoading(false);
    }
    load();
  }, [userKey]);

  async function saveProfile(p: Omit<UserProfile, 'user_key'>) {
    const payload = { ...p, user_key: userKey };
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(payload, { onConflict: 'user_key' })
      .select()
      .maybeSingle();
    if (!error && data) {
      setProfile(data as UserProfile);
    }
    return { error };
  }

  return { profile, loading, saveProfile, userKey };
}
