export type Mood = 1 | 2 | 3 | 4 | 5; // dead inside → thriving
export type Energy = "low" | "medium" | "high";
export type Stress = "chill" | "a little" | "a lot" | "send help";

export type HabitId = "water" | "sleep" | "movement" | "screen" | "mindfulness";

export interface VibeCheck {
  date: string;
  mood: Mood;
  energy: Energy;
  stress: Stress;
  sleepHours: number;
}

export interface HabitLog {
  date: string;
  water: number;
  sleep: number;
  movement: number;
  screen: number;
  mindfulness: number;
}

export interface DayRecord {
  date: string;
  check?: VibeCheck;
  habits: HabitLog;
  vibeScore?: number;
  archetype?: string;
  supportMode?: boolean;
}

export interface Archetype {
  name: string;
  vibe: string;
  emoji: string;
  range: [number, number];
  bg: string;   // solid background hex
  fg: string;   // text color for explicit contrast
}

export interface Reminder {
  id: string;
  habit: HabitId | "general";
  text: string;
  tone: "sarcastic" | "support";
  ts: number;
}

export const HABITS: { id: HabitId; label: string; emoji: string; target: number; unit: string }[] = [
  { id: "water", label: "Water", emoji: "💧", target: 8, unit: "glasses" },
  { id: "sleep", label: "Sleep", emoji: "😴", target: 8, unit: "hours" },
  { id: "movement", label: "Movement", emoji: "🏃", target: 30, unit: "min" },
  { id: "screen", label: "Screen break", emoji: "📵", target: 5, unit: "breaks" },
  { id: "mindfulness", label: "Mindful", emoji: "😌", target: 5, unit: "min" },
];
