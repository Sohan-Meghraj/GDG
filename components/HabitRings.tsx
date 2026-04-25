"use client";
import { HABITS, HabitId, HabitLog } from "@/lib/types";

interface Props {
  habits: HabitLog;
  onTap: (h: HabitId) => void;
  onReset: (h: HabitId) => void;
  disabled?: boolean;
}

export default function HabitRings({ habits, onTap, onReset, disabled }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {HABITS.map((h) => {
        const v = habits[h.id] || 0;
        const pct = Math.min(100, (v / h.target) * 100);
        const done = pct >= 100;
        return (
          <button
            key={h.id}
            onClick={() => onTap(h.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              onReset(h.id);
            }}
            disabled={disabled}
            className={`text-left p-4 border transition disabled:opacity-50 ${
              done
                ? "bg-thrive text-black border-thrive"
                : "bg-panel border-line hover:border-ink"
            }`}
            title="Tap to log. Right-click to reset."
          >
            <Ring pct={pct} done={done} />
            <div className="mt-3 flex items-center justify-between">
              <div className="font-bold text-sm uppercase tracking-wide">
                {h.emoji} {h.label}
              </div>
              {done && <span className="text-[10px] font-extrabold uppercase">DONE</span>}
            </div>
            <div className={`text-xs mt-1 font-mono ${done ? "text-black/70" : "text-muted"}`}>
              {v}/{h.target} {h.unit}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Ring({ pct, done }: { pct: number; done: boolean }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const off = c - (pct / 100) * c;
  const stroke = done ? "#000" : "#ff2d6f";
  const track = done ? "rgba(0,0,0,0.15)" : "#1c1c1c";
  return (
    <svg viewBox="0 0 70 70" className="w-14 h-14">
      <circle cx="35" cy="35" r={r} stroke={track} strokeWidth="7" fill="none" />
      <circle
        cx="35"
        cy="35"
        r={r}
        stroke={stroke}
        strokeWidth="7"
        fill="none"
        strokeLinecap="butt"
        strokeDasharray={c}
        strokeDashoffset={off}
        transform="rotate(-90 35 35)"
      />
    </svg>
  );
}
