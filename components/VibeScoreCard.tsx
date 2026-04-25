"use client";
import { archetypeFor } from "@/lib/scoring";

export default function VibeScoreCard({ score }: { score: number }) {
  const arch = archetypeFor(score);
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  return (
    <div
      className="p-6 sm:p-8 border-2"
      style={{ background: arch.bg, color: arch.fg, borderColor: "#000" }}
    >
      <div className="flex items-center gap-6 flex-wrap">
        <svg viewBox="0 0 180 180" className="w-36 h-36 shrink-0">
          <circle cx="90" cy="90" r={radius} stroke={arch.fg} strokeOpacity="0.15" strokeWidth="14" fill="none" />
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke={arch.fg}
            strokeWidth="14"
            fill="none"
            strokeLinecap="butt"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 90 90)"
          />
          <text x="90" y="103" textAnchor="middle" fill={arch.fg} fontSize="56" fontWeight="900" letterSpacing="-3">
            {score}
          </text>
        </svg>
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-widest opacity-70 mb-2">
            Today you are
          </div>
          <div className="display text-4xl sm:text-5xl">{arch.name.toUpperCase()}</div>
          <div className="mt-2 font-semibold opacity-80">{arch.vibe}</div>
          <div className="font-mono text-xs uppercase mt-4 opacity-70">
            range · {arch.range[0]} – {arch.range[1]}
          </div>
        </div>
      </div>
    </div>
  );
}
