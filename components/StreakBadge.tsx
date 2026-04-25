"use client";
import { streakMessage } from "@/lib/scoring";

export default function StreakBadge({ days, paused }: { days: number; paused?: boolean }) {
  return (
    <div className="panel-flat flex items-center gap-4">
      <div className="w-14 h-14 bg-hot text-black flex items-center justify-center font-extrabold text-2xl">
        {days}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-extrabold uppercase tracking-wide text-sm">
          Day Streak {paused && <span className="ml-2 text-flop">· paused</span>}
        </div>
        <div className="text-muted text-sm mt-0.5">{streakMessage(days)}</div>
      </div>
    </div>
  );
}
