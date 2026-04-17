export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';

export type Sensitivity =
  | 'asthma'
  | 'allergies'
  | 'heart_condition'
  | 'elderly'
  | 'child'
  | 'smoker'
  | 'dust_allergy'
  | 'pregnancy';

export type AQICategory = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very_unhealthy' | 'hazardous';

export type FilterType = 'car' | 'ac' | 'air_purifier';

export interface UserProfile {
  id?: string;
  user_key: string;
  age: number;
  activity_level: ActivityLevel;
  sensitivities: Sensitivity[];
  city: string;
  lat: number;
  lon: number;
}

export interface AQIReading {
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  category: AQICategory;
  timestamp: Date;
}

export interface ForecastHour {
  hour: Date;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  category: AQICategory;
  label: string;
}

export interface BestWindow {
  start: Date;
  end: Date;
  avgAqi: number;
  category: AQICategory;
}

export interface SymptomLog {
  id?: string;
  user_key: string;
  logged_at?: Date;
  energy_level: number;
  breathing_quality: number;
  eye_irritation: boolean;
  headache: boolean;
  throat_irritation: boolean;
  notes: string;
  aqi_at_time: number;
  pm25_at_time: number;
  no2_at_time: number;
  o3_at_time: number;
}

export interface CorrelationInsight {
  pollutant: string;
  symptom: string;
  threshold: number;
  correlation: number;
  message: string;
  recommendation: string;
}

export interface FilterRecord {
  id?: string;
  user_key: string;
  filter_type: FilterType;
  last_changed_at: Date;
  high_pollution_hours: number;
  total_hours: number;
  estimated_replacement_date?: Date;
  notes: string;
}

export interface HealthEquivalent {
  label: string;
  description: string;
  icon: string;
  severity: number;
}
