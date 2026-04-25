import { Archetype, DayRecord, HABITS, HabitLog, VibeCheck } from "./types";

// Solid colors only. Each pair is hand-checked for contrast (WCAG AA on body copy).
export const ARCHETYPES: Archetype[] = [
  { name: "Main Character",     vibe: "Absolutely thriving",     emoji: "✨", range: [85, 100], bg: "#c0ff3e", fg: "#000000" },
  { name: "That Girl/That Guy", vibe: "Doing well, keep it up",  emoji: "🌿", range: [70, 84],  bg: "#f4ead8", fg: "#000000" },
  { name: "Chaotic Neutral",    vibe: "Mid, but recoverable",    emoji: "🌀", range: [55, 69],  bg: "#ffd24a", fg: "#000000" },
  { name: "NPC Energy",         vibe: "Coasting, needs a nudge", emoji: "🤖", range: [40, 54],  bg: "#9a9a9a", fg: "#000000" },
  { name: "Villain Arc",        vibe: "Things need attention",   emoji: "🔥", range: [25, 39],  bg: "#ff3b3b", fg: "#ffffff" },
  { name: "Full Flop Era",      vibe: "Support mode activates",  emoji: "🫂", range: [0, 24],   bg: "#5a82ff", fg: "#ffffff" },
];

export function archetypeFor(score: number): Archetype {
  return ARCHETYPES.find((a) => score >= a.range[0] && score <= a.range[1]) ?? ARCHETYPES[ARCHETYPES.length - 1];
}

const MOOD_PTS: Record<number, number> = { 1: 0, 2: 25, 3: 55, 4: 80, 5: 100 };
const ENERGY_PTS = { low: 30, medium: 65, high: 95 } as const;
const STRESS_PTS = { chill: 95, "a little": 75, "a lot": 40, "send help": 10 } as const;

function sleepPoints(h: number) {
  if (h >= 7 && h <= 9) return 100;
  if (h >= 6 && h < 7) return 70;
  if (h > 9 && h <= 10) return 80;
  if (h >= 5 && h < 6) return 45;
  if (h >= 4 && h < 5) return 25;
  return 5;
}

export function habitCompletion(h: HabitLog): number {
  const ratios = HABITS.map((meta) => Math.min(1, (h[meta.id] || 0) / meta.target));
  return ratios.reduce((a, b) => a + b, 0) / HABITS.length;
}

export function computeVibeScore(check: VibeCheck | undefined, habits: HabitLog): number {
  let base = 50;
  if (check) {
    base =
      MOOD_PTS[check.mood] * 0.35 +
      ENERGY_PTS[check.energy] * 0.2 +
      STRESS_PTS[check.stress] * 0.25 +
      sleepPoints(check.sleepHours) * 0.2;
  }
  const habitBoost = habitCompletion(habits) * 20 - 10;
  return Math.max(0, Math.min(100, Math.round(base + habitBoost)));
}

export function shouldActivateSupport(check: VibeCheck | undefined, score: number): boolean {
  if (!check) return false;
  if (check.mood <= 2) return true;
  if (check.stress === "send help") return true;
  if (score < 30) return true;
  return false;
}

export function streakLength(records: DayRecord[]): number {
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < sorted.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const expectedStr = isoDate(expected);
    const day = sorted[i];
    if (!day || day.date !== expectedStr) break;
    if (day.check || day.supportMode) streak += 1;
    else break;
  }
  return streak;
}

export function streakMessage(n: number): string {
  if (n >= 30) return "30 days. You're the main character now.";
  if (n >= 14) return "Two weeks. The glow-up is real.";
  if (n >= 7) return "A whole week? Lowkey iconic.";
  if (n >= 3) return "3 days in. You're eating 🍽️";
  if (n >= 1) return "Day one. The villain origin story begins.";
  return "The flop era begins. Come back tomorrow.";
}

export function isoDate(d = new Date()): string {
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function emptyHabits(date = isoDate()): HabitLog {
  return { date, water: 0, sleep: 0, movement: 0, screen: 0, mindfulness: 0 };
}

// Consecutive days ending today where vibe score was below the threshold (default 30, the support-mode line).
export function consecutiveLowDays(records: DayRecord[], threshold = 30): number {
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  let count = 0;
  const today = new Date();
  for (let i = 0; i < sorted.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const expectedStr = isoDate(expected);
    const day = sorted[i];
    if (!day || day.date !== expectedStr) break;
    if (day.vibeScore !== undefined && day.vibeScore < threshold) count += 1;
    else break;
  }
  return count;
}
