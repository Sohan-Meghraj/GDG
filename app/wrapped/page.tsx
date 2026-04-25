"use client";
import { useMemo } from "react";
import { useVibeStore } from "@/lib/store";
import { archetypeFor, habitCompletion } from "@/lib/scoring";
import { HABITS, HabitId } from "@/lib/types";
import BackButton from "@/components/BackButton";

export default function WrappedPage() {
  const { hydrated, days } = useVibeStore();
  const summary = useMemo(() => buildSummary(days), [days]);

  if (!hydrated) return <div className="text-muted">Loading…</div>;

  if (!summary) {
    return (
      <div className="space-y-6">
        <BackButton />
        <div className="panel-flat">
          <div className="font-extrabold uppercase">Not enough data yet</div>
          <div className="text-muted text-sm mt-1">
            Do a few vibe checks (or seed a demo week from home) and your weekly Wrapped lands here.
          </div>
        </div>
      </div>
    );
  }

  const arch = archetypeFor(summary.avgScore);

  return (
    <div className="space-y-8">
      <BackButton />
      <header>
        <div className="font-mono text-xs uppercase tracking-widest text-muted">/ Vibe wrapped</div>
        <h1 className="display-lg mt-2">YOUR WEEK, DECODED.</h1>
        <p className="text-muted mt-3">Screenshot it. Share it. Be the main character.</p>
      </header>

      {/* Shareable card — solid color, no gradients */}
      <div
        id="wrapped-card"
        className="p-8 sm:p-10 border-2"
        style={{ background: arch.bg, color: arch.fg, borderColor: arch.fg }}
      >
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest opacity-80">
          <div>VIBECARE · WRAPPED</div>
          <div>{summary.weekLabel}</div>
        </div>

        <div className="mt-8 flex items-end gap-4 flex-wrap">
          <div className="display text-[clamp(5rem,18vw,10rem)] leading-none">
            {summary.avgScore}
          </div>
          <div className="pb-3">
            <div className="display text-2xl sm:text-3xl">{arch.emoji} {arch.name.toUpperCase()}</div>
            <div className="text-sm opacity-80 mt-1 font-semibold">{summary.weekArchetype}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-0 mt-8 border-2" style={{ borderColor: arch.fg }}>
          <Tile fg={arch.fg} label="Best day" value={summary.bestDay.label} sub={`Score ${summary.bestDay.score}`} border="right bottom" />
          <Tile fg={arch.fg} label="Worst day" value={summary.worstDay.label} sub={summary.worstDay.reason} border="bottom" />
          <Tile fg={arch.fg} label="Most done" value={`${summary.mostDoneEmoji} ${summary.mostDoneLabel}`} sub={`${summary.mostDonePct}%`} border="right" />
          <Tile fg={arch.fg} label="Most skipped" value={`${summary.mostSkippedEmoji} ${summary.mostSkippedLabel}`} sub={summary.mostSkippedRoast} />
        </div>
      </div>

      <p className="text-muted text-xs uppercase tracking-widest font-mono">
        Tip — screenshot the card above for IG stories.
      </p>
    </div>
  );
}

function Tile({
  label,
  value,
  sub,
  fg,
  border = "",
}: {
  label: string;
  value: string;
  sub?: string;
  fg: string;
  border?: string;
}) {
  const bd: React.CSSProperties = {};
  if (border.includes("right")) bd.borderRight = `2px solid ${fg}`;
  if (border.includes("bottom")) bd.borderBottom = `2px solid ${fg}`;
  return (
    <div className="p-4" style={bd}>
      <div className="text-[10px] uppercase tracking-widest font-extrabold opacity-70">{label}</div>
      <div className="font-extrabold mt-1">{value}</div>
      {sub && <div className="text-xs opacity-80 mt-1">{sub}</div>}
    </div>
  );
}

function buildSummary(days: ReturnType<typeof useVibeStore>["days"]) {
  const withCheck = days.filter((d) => d.check && typeof d.vibeScore === "number");
  if (withCheck.length === 0) return null;

  const last7 = withCheck.slice(-7);
  const scores = last7.map((d) => d.vibeScore!);
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

  const best = [...last7].sort((a, b) => b.vibeScore! - a.vibeScore!)[0];
  const worst = [...last7].sort((a, b) => a.vibeScore! - b.vibeScore!)[0];

  const counts: Record<HabitId, number> = { water: 0, sleep: 0, movement: 0, screen: 0, mindfulness: 0 };
  for (const d of last7) {
    for (const h of HABITS) {
      const v = (d.habits as unknown as Record<string, number>)[h.id] || 0;
      counts[h.id] += Math.min(1, v / h.target);
    }
  }
  const habitPct = Object.fromEntries(
    HABITS.map((h) => [h.id, Math.round((counts[h.id] / last7.length) * 100)])
  ) as Record<HabitId, number>;

  const sortedHabits = HABITS.slice().sort((a, b) => habitPct[b.id] - habitPct[a.id]);
  const mostDone = sortedHabits[0];
  const mostSkipped = sortedHabits[sortedHabits.length - 1];

  const completionWorst = Math.round(habitCompletion(worst.habits) * 100);
  const worstReason =
    (worst.check?.sleepHours ?? 8) < 6
      ? `Culprit: ${worst.check?.sleepHours}h of sleep`
      : completionWorst < 40
      ? "Habits tanked that day"
      : worst.check?.stress === "send help" || worst.check?.stress === "a lot"
      ? "Stress was loud that day"
      : "Off day energy";

  const roasts: Record<HabitId, string> = {
    water: "Bottle stayed full. Iconic restraint.",
    sleep: "Rest was optional, apparently.",
    movement: "The couch deserves rent.",
    screen: "The phone won this week.",
    mindfulness: "Thoughts ran wild and free.",
  };

  const archetypes = [
    "Chaotic but self-aware",
    "Slept on, but trying",
    "Caffeine-fueled visionary",
    "Quietly thriving",
    "Soft launch into healing",
  ];
  const weekArchetype = archetypes[avgScore % archetypes.length];

  const fmt = (date: string) => new Date(date).toLocaleDateString(undefined, { weekday: "long" });

  return {
    weekLabel: `${last7[0].date} → ${last7[last7.length - 1].date}`,
    avgScore,
    weekArchetype,
    bestDay: { label: fmt(best.date), score: best.vibeScore! },
    worstDay: { label: fmt(worst.date), reason: worstReason },
    mostDoneLabel: mostDone.label,
    mostDoneEmoji: mostDone.emoji,
    mostDonePct: habitPct[mostDone.id],
    mostSkippedLabel: mostSkipped.label,
    mostSkippedEmoji: mostSkipped.emoji,
    mostSkippedRoast: roasts[mostSkipped.id],
  };
}
