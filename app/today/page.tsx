"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import VibeScoreCard from "@/components/VibeScoreCard";
import HabitRings from "@/components/HabitRings";
import StreakBadge from "@/components/StreakBadge";
import SupportBanner from "@/components/SupportBanner";
import ReminderCard from "@/components/Reminder";
import BackButton from "@/components/BackButton";
import ScoreDelta from "@/components/ScoreDelta";
import MilestoneToast from "@/components/MilestoneToast";
import NotificationToggle, { fireNotification } from "@/components/NotificationToggle";
import CrisisChain from "@/components/CrisisChain";
import { useVibeStore } from "@/lib/store";
import { consecutiveLowDays, streakLength } from "@/lib/scoring";
import { HABITS, HabitId, Reminder } from "@/lib/types";

export default function TodayPage() {
  const {
    hydrated,
    today,
    days,
    reminders,
    tapHabit,
    resetHabit,
    addReminder,
    seedDemoWeek,
    clearAll,
  } = useVibeStore();
  const [busy, setBusy] = useState(false);

  const streak = useMemo(() => streakLength(days), [days]);
  const lowStreak = useMemo(() => consecutiveLowDays(days), [days]);
  const supportMode = !!today.supportMode;
  const crisisActive = lowStreak >= 3;

  useEffect(() => {
    if (!hydrated || !today.check || reminders.length > 0) return;
    const missing = missingHabit(today.habits);
    if (!missing) return;
    fetchAgent(supportMode ? "support" : "sarcasm", missing, today, addReminder);
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const triggerNudge = async (habit?: HabitId) => {
    setBusy(true);
    const target = habit ?? missingHabit(today.habits) ?? "water";
    await fetchAgent(supportMode ? "support" : "sarcasm", target, today, addReminder);
    setBusy(false);
  };

  if (!hydrated) return <div className="text-muted">Loading your vibe…</div>;

  const hasCheck = !!today.check;
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      <MilestoneToast streak={streak} />
      <BackButton />
      <header>
        <div className="font-mono text-xs uppercase tracking-widest text-muted">{dateLabel}</div>
        <h1 className="display-lg mt-2">YOUR DAY.</h1>
      </header>

      {!hasCheck ? (
        <div className="panel-flat flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-hot">Step one</div>
            <div className="display text-2xl mt-1">DO TODAY&apos;S VIBE CHECK</div>
            <div className="text-muted mt-1 text-sm">60 seconds. Four taps. Score unlocks.</div>
          </div>
          <Link href="/vibe-check" className="btn-loud">Start →</Link>
        </div>
      ) : (
        <div className="relative">
          <ScoreDelta score={today.vibeScore} />
          <VibeScoreCard score={today.vibeScore ?? 0} />
        </div>
      )}

      {crisisActive && <CrisisChain consecutiveLow={lowStreak} />}
      {supportMode && !crisisActive && <SupportBanner />}

      <StreakBadge days={streak} paused={supportMode} />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="display text-xl">TODAY&apos;S HABITS</h2>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            tap = log · right-click = reset
          </span>
        </div>
        <HabitRings habits={today.habits} onTap={tapHabit} onReset={resetHabit} disabled={!hasCheck} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="display text-xl">
            {supportMode ? "GENTLE CHECK-INS" : "SARCASTIC REMINDERS"}
          </h2>
          <div className="flex gap-2 items-center">
            <NotificationToggle />
            <button
              className="btn-ghost text-xs py-2 px-3"
              onClick={() => triggerNudge()}
              disabled={busy || !hasCheck}
            >
              {busy ? "thinking…" : "trigger one"}
            </button>
          </div>
        </div>
        {reminders.length === 0 ? (
          <div className="panel-flat text-muted text-sm">
            Skip a habit and your phone will roast you. Or hit “trigger one” to demo it.
          </div>
        ) : (
          <div className="space-y-2">
            {reminders.slice(0, 5).map((r) => (
              <ReminderCard key={r.id} r={r} />
            ))}
          </div>
        )}
      </section>

      <section className="panel-flat">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="display text-base">DEMO CONTROLS</div>
            <div className="text-muted text-sm">
              Seed a week of data so Insights and Wrapped have something to chew on.
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={seedDemoWeek}>Seed demo week</button>
            <button className="btn-ghost" onClick={clearAll}>Reset</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function missingHabit(habits: { water: number; sleep: number; movement: number; screen: number; mindfulness: number }): HabitId | null {
  for (const h of HABITS) {
    const v = (habits as Record<string, number>)[h.id] || 0;
    if (v < h.target) return h.id;
  }
  return null;
}

async function fetchAgent(
  kind: "sarcasm" | "support",
  habit: HabitId,
  today: ReturnType<typeof useVibeStore>["today"],
  addReminder: (r: Reminder) => void
) {
  try {
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        habit,
        context: {
          mood: today.check?.mood,
          stress: today.check?.stress,
          energy: today.check?.energy,
          sleep: today.check?.sleepHours,
          vibeScore: today.vibeScore,
          time: new Date().toLocaleTimeString(),
          missed: habit,
        },
      }),
    });
    const data = (await res.json()) as { text: string };
    addReminder({
      id: crypto.randomUUID(),
      habit,
      text: data.text,
      tone: kind === "support" ? "support" : "sarcastic",
      ts: Date.now(),
    });
    fireNotification(
      kind === "support" ? "VIBECARE." : `🎤 ${habit.toUpperCase()}`,
      data.text
    );
  } catch {
    // ignore
  }
}
