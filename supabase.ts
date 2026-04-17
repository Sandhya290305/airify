import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function getUserKey(): string {
  let key = localStorage.getItem('life_assistant_user_key');
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem('life_assistant_user_key', key);
  }
  return key;
}
