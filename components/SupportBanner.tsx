"use client";
import { useState } from "react";

export default function SupportBanner() {
  const [breathing, setBreathing] = useState(false);
  return (
    <div className="panel-flat bg-cream text-black border-cream">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-black text-cream flex items-center justify-center text-2xl shrink-0">
          🫂
        </div>
        <div className="flex-1">
          <div className="font-extrabold uppercase tracking-wide">Support mode is on</div>
          <div className="text-sm mt-1 opacity-80">
            Streaks are paused, not broken. No habit shaming today. Just one breath at a time.
          </div>
          <div className="mt-4 flex gap-2 flex-wrap">
            <button
              className="btn bg-black text-cream rounded-none uppercase"
              onClick={() => setBreathing((v) => !v)}
            >
              {breathing ? "Stop breathing" : "I need support"}
            </button>
            <a
              className="btn bg-transparent text-black border border-black rounded-none uppercase"
              href="https://findahelpline.com"
              target="_blank"
              rel="noreferrer"
            >
              Find a helpline
            </a>
          </div>
          {breathing && <Breathing />}
        </div>
      </div>
    </div>
  );
}

function Breathing() {
  return (
    <div className="mt-5 flex flex-col items-center gap-3 py-4">
      <div
        className="w-32 h-32 bg-black"
        style={{ animation: "breathe 11s ease-in-out infinite" }}
      />
      <div className="text-xs uppercase tracking-widest font-bold">In 4 · Hold 7 · Out 8</div>
      <style>{`
        @keyframes breathe {
          0%   { transform: scale(0.6); }
          36%  { transform: scale(1.15); }
          63%  { transform: scale(1.15); }
          100% { transform: scale(0.6); }
        }
      `}</style>
    </div>
  );
}
