"use client";
import { useCallback, useEffect, useState } from "react";
import { DayRecord, HABITS, HabitId, HabitLog, Reminder, VibeCheck } from "./types";
import { computeVibeScore, archetypeFor, emptyHabits, isoDate, shouldActivateSupport } from "./scoring";

const KEY = "vibecare:v1";

interface StoreShape {
  days: Record<string, DayRecord>;
  reminders: Reminder[];
  buddy?: { name: string; matchedAt: number };
}

function load(): StoreShape {
  if (typeof window === "undefined") return { days: {}, reminders: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { days: {}, reminders: [] };
    return JSON.parse(raw) as StoreShape;
  } catch {
    return { days: {}, reminders: [] };
  }
}

function save(s: StoreShape) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function useVibeStore() {
  const [state, setState] = useState<StoreShape>({ days: {}, reminders: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  const persist = useCallback((mut: (s: StoreShape) => StoreShape) => {
    setState((prev) => {
      const next = mut(prev);
      save(next);
      return next;
    });
  }, []);

  const today = isoDate();
  const todayRecord: DayRecord =
    state.days[today] ?? { date: today, habits: emptyHabits(today) };

  const recompute = (rec: DayRecord): DayRecord => {
    const score = computeVibeScore(rec.check, rec.habits);
    const arch = archetypeFor(score);
    return {
      ...rec,
      vibeScore: score,
      archetype: arch.name,
      supportMode: shouldActivateSupport(rec.check, score),
    };
  };

  const setVibeCheck = (check: VibeCheck) => {
    persist((s) => {
      const prev = s.days[check.date] ?? { date: check.date, habits: emptyHabits(check.date) };
      const updated = recompute({
        ...prev,
        check,
        habits: { ...prev.habits, sleep: check.sleepHours },
      });
      return { ...s, days: { ...s.days, [check.date]: updated } };
    });
  };

  const tapHabit = (habit: HabitId) => {
    persist((s) => {
      const prev = s.days[today] ?? { date: today, habits: emptyHabits(today) };
      const meta = HABITS.find((h) => h.id === habit)!;
      const inc = habit === "movement" ? 5 : habit === "mindfulness" ? 1 : 1;
      const nextVal = Math.min(meta.target, (prev.habits[habit] || 0) + inc);
      const habits: HabitLog = { ...prev.habits, [habit]: nextVal };
      const updated = recompute({ ...prev, habits });
      return { ...s, days: { ...s.days, [today]: updated } };
    });
  };

  const resetHabit = (habit: HabitId) => {
    persist((s) => {
      const prev = s.days[today] ?? { date: today, habits: emptyHabits(today) };
      const habits = { ...prev.habits, [habit]: 0 };
      return { ...s, days: { ...s.days, [today]: recompute({ ...prev, habits }) } };
    });
  };

  const addReminder = (r: Reminder) => {
    persist((s) => ({ ...s, reminders: [r, ...s.reminders].slice(0, 30) }));
  };

  const seedDemoWeek = () => {
    persist((s) => {
      const days = { ...s.days };
      const now = new Date();
      const moods: number[] = [4, 3, 2, 4, 5, 3, 4];
      const sleeps = [7.5, 6, 4, 7, 8.5, 6.5, 7];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const date = isoDate(d);
        if (days[date]?.check) continue;
        const idx = 6 - i;
        const check: VibeCheck = {
          date,
          mood: moods[idx] as VibeCheck["mood"],
          energy: idx === 2 ? "low" : idx === 4 ? "high" : "medium",
          stress: idx === 2 ? "a lot" : idx === 4 ? "chill" : "a little",
          sleepHours: sleeps[idx],
        };
        const habits: HabitLog = {
          date,
          water: [6, 5, 2, 7, 8, 5, 6][idx],
          sleep: sleeps[idx],
          movement: [25, 15, 0, 30, 45, 20, 30][idx],
          screen: [3, 2, 1, 4, 5, 3, 3][idx],
          mindfulness: [5, 3, 0, 5, 5, 4, 5][idx],
        };
        const rec = recompute({ date, check, habits });
        days[date] = rec;
      }
      return { ...s, days };
    });
  };

  const clearAll = () => {
    save({ days: {}, reminders: [] });
    setState({ days: {}, reminders: [] });
  };

  const allDays = Object.values(state.days).sort((a, b) => (a.date < b.date ? -1 : 1));

  return {
    hydrated,
    today: todayRecord,
    days: allDays,
    reminders: state.reminders,
    setVibeCheck,
    tapHabit,
    resetHabit,
    addReminder,
    seedDemoWeek,
    clearAll,
  };
}
