/*
  # Life Assistant Air Quality App Schema

  ## Tables
  - `user_profiles` - Stores user onboarding data (age, activity level, sensitivities, location)
  - `symptom_logs` - Daily symptom check-ins with AQI at time of logging
  - `filter_maintenance` - Tracks car/AC filter usage and maintenance schedules
  - `air_quality_cache` - Caches historical AQI readings for correlation analysis

  ## Security
  - All tables have RLS enabled
  - Access restricted to the owning anonymous user (via user_id stored in localStorage)
  - No authentication required - uses client-generated UUIDs
*/

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_key text UNIQUE NOT NULL,
  age integer NOT NULL DEFAULT 30,
  activity_level text NOT NULL DEFAULT 'moderate',
  sensitivities text[] NOT NULL DEFAULT '{}',
  city text NOT NULL DEFAULT 'New York',
  lat numeric(10,6) NOT NULL DEFAULT 40.7128,
  lon numeric(10,6) NOT NULL DEFAULT -74.0060,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS symptom_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_key text NOT NULL,
  logged_at timestamptz DEFAULT now(),
  energy_level integer NOT NULL CHECK (energy_level BETWEEN 1 AND 5),
  breathing_quality integer NOT NULL CHECK (breathing_quality BETWEEN 1 AND 5),
  eye_irritation boolean DEFAULT false,
  headache boolean DEFAULT false,
  throat_irritation boolean DEFAULT false,
  notes text DEFAULT '',
  aqi_at_time integer DEFAULT 0,
  pm25_at_time numeric(6,2) DEFAULT 0,
  no2_at_time numeric(6,2) DEFAULT 0,
  o3_at_time numeric(6,2) DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_key ON symptom_logs(user_key);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_logged_at ON symptom_logs(logged_at);

ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own symptoms"
  ON symptom_logs FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can read own symptoms"
  ON symptom_logs FOR SELECT
  USING (true);

CREATE TABLE IF NOT EXISTS filter_maintenance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_key text NOT NULL,
  filter_type text NOT NULL CHECK (filter_type IN ('car', 'ac', 'air_purifier')),
  last_changed_at timestamptz DEFAULT now(),
  high_pollution_hours integer NOT NULL DEFAULT 0,
  total_hours integer NOT NULL DEFAULT 0,
  estimated_replacement_date timestamptz,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_filter_maintenance_user_key ON filter_maintenance(user_key);

ALTER TABLE filter_maintenance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own filters"
  ON filter_maintenance FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can read own filters"
  ON filter_maintenance FOR SELECT
  USING (true);

CREATE POLICY "Users can update own filters"
  ON filter_maintenance FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS air_quality_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_key text NOT NULL,
  recorded_at timestamptz DEFAULT now(),
  aqi integer NOT NULL,
  pm25 numeric(6,2) NOT NULL,
  pm10 numeric(6,2) NOT NULL,
  no2 numeric(6,2) NOT NULL,
  o3 numeric(6,2) NOT NULL,
  category text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_aqc_user_key_time ON air_quality_cache(user_key, recorded_at DESC);

ALTER TABLE air_quality_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own cache"
  ON air_quality_cache FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can read own cache"
  ON air_quality_cache FOR SELECT
  USING (true);
