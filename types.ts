

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: 'daily' | 'twice_daily' | 'weekly' | 'as_needed';
  reminderTime?: string;
  reminderEnabled: boolean;
}

export interface UserProfile {
  name: string;
  age: number;
  gender?: 'male' | 'female' | 'other';
  weight?: string;
  height?: string;
  goal: string;
  diabetesType?: 'Type 1' | 'Type 2' | 'Pre-diabetes' | 'Gestational' | 'None';
  conditions?: string[];
  medicalHistory?: string;
  medications: Medication[];
  doctorName?: string;
  emergencyContact?: string;
  caregiverName?: string;
  caregiverEmail?: string;
  sleepTimeStart: string;
  sleepTimeEnd: string;
  notificationsEnabled: boolean;
  isOnboarded: boolean;
  profilePicture?: string;
  connectedDevice?: 'apple' | 'fitbit' | 'garmin' | null;
  // GlucoWise Sensor Data
  sensorConnected?: boolean;
  sensorBattery?: number;
}

export interface Ingredient {
  name: string;
  quantity: string;
  unit: string;
}

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  calories: number;
  carbs: number;
  time: string;
  ingredients?: Ingredient[];
}

export interface GlucoseDataPoint {
  time: string;
  value: number; // mg/dL
  heartRate?: number; // bpm
  predicted?: boolean;
}

export interface SpikePrediction {
  riskLevel: 'Low' | 'Medium' | 'High';
  spikeProbability: number; // 0-100
  explanation: string;
  alternativeSuggestion: string;
  // Extended fields for Image Analysis
  foodName?: string;
  nutrition?: {
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
  };
  stabilizationTips?: string[];
  predictedCurve?: GlucoseDataPoint[]; // New field for graph
}

export interface ExerciseSession {
  id: string;
  type: string;
  duration: string;
  time: string;
  calories: number;
  glucoseImpact: number; // Negative means drop
  avgHeartRate: number;
}

export interface HRVDataPoint {
  time: string;
  value: number; // ms
}

export type ViewState = 'start' | 'signup' | 'onboarding' | 'dashboard';

export const MOCK_GLUCOSE_DATA: GlucoseDataPoint[] = [
  { time: '06:00', value: 95, heartRate: 62 },
  { time: '07:00', value: 98, heartRate: 65 },
  { time: '08:00', value: 105, heartRate: 70 },
  { time: '09:00', value: 145, heartRate: 88 }, // Post-breakfast spike + commute
  { time: '10:00', value: 130, heartRate: 85 }, 
  { time: '11:00', value: 110, heartRate: 72 },
  { time: '12:00', value: 105, heartRate: 68 },
  { time: '13:00', value: 135, heartRate: 75 }, // Lunch
  { time: '14:00', value: 125, heartRate: 78 },
  { time: '15:00', value: 115, heartRate: 110 }, // Workout - High HR, Lowering Glucose
  { time: '16:00', value: 100, heartRate: 85 },
];

export const MOCK_WEEKLY_DATA: GlucoseDataPoint[] = [
  { time: 'Mon', value: 118, heartRate: 70 },
  { time: 'Tue', value: 112, heartRate: 72 },
  { time: 'Wed', value: 125, heartRate: 68 },
  { time: 'Thu', value: 142, heartRate: 75 },
  { time: 'Fri', value: 110, heartRate: 74 },
  { time: 'Sat', value: 98, heartRate: 65 },
  { time: 'Sun', value: 105, heartRate: 66 },
];

export const MOCK_SLEEP_GLUCOSE_DATA: GlucoseDataPoint[] = [
  { time: '22:00', value: 110, heartRate: 65 },
  { time: '23:00', value: 108, heartRate: 63 },
  { time: '00:00', value: 105, heartRate: 60 },
  { time: '01:00', value: 102, heartRate: 59 },
  { time: '02:00', value: 98, heartRate: 58 },
  { time: '03:00', value: 96, heartRate: 58 },
  { time: '04:00', value: 95, heartRate: 57 },
  { time: '05:00', value: 98, heartRate: 59 },
  { time: '06:00', value: 100, heartRate: 60 },
];

export const MOCK_EXERCISE_SESSIONS: ExerciseSession[] = [
  {
    id: '1',
    type: 'Morning Run',
    duration: '30 min',
    time: '07:00 AM',
    calories: 320,
    glucoseImpact: -24,
    avgHeartRate: 145
  },
  {
    id: '2',
    type: 'Yoga Flow',
    duration: '45 min',
    time: 'Yesterday',
    calories: 180,
    glucoseImpact: -12,
    avgHeartRate: 95
  }
];

export const MOCK_HRV_DATA: HRVDataPoint[] = [
  { time: '06:00', value: 45 },
  { time: '08:00', value: 55 },
  { time: '10:00', value: 42 }, // Stress spike
  { time: '12:00', value: 48 },
  { time: '14:00', value: 52 },
  { time: '16:00', value: 65 },
];

export const PRESET_MEALS: Meal[] = [
  { 
    id: '1', 
    name: 'Oatmeal & Berries', 
    type: 'breakfast', 
    calories: 350, 
    carbs: 45, 
    time: '08:00',
    ingredients: [
      { name: 'Oats', quantity: '1', unit: 'cup' },
      { name: 'Blueberries', quantity: '0.5', unit: 'cup' }
    ]
  },
  { 
    id: '2', 
    name: 'Grilled Chicken Salad', 
    type: 'lunch', 
    calories: 450, 
    carbs: 15, 
    time: '12:30',
    ingredients: [
      { name: 'Chicken Breast', quantity: '4', unit: 'oz' },
      { name: 'Mixed Greens', quantity: '2', unit: 'cup' }
    ]
  },
  { 
    id: '3', 
    name: 'Almonds & Apple', 
    type: 'snack', 
    calories: 200, 
    carbs: 20, 
    time: '15:00',
    ingredients: [
      { name: 'Almonds', quantity: '10', unit: 'piece' },
      { name: 'Apple', quantity: '1', unit: 'piece' }
    ]
  },
  { 
    id: '4', 
    name: 'Salmon & Asparagus', 
    type: 'dinner', 
    calories: 500, 
    carbs: 5, 
    time: '19:00',
    ingredients: [
      { name: 'Salmon', quantity: '6', unit: 'oz' },
      { name: 'Asparagus', quantity: '6', unit: 'piece' }
    ]
  },
];