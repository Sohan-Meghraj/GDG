"use client";
import { useEffect, useState } from "react";

const MILESTONES = [
  { days: 3, headline: "3 DAYS IN.", sub: "You're eating 🍽️" },
  { days: 7, headline: "A WHOLE WEEK.", sub: "Lowkey iconic." },
  { days: 14, headline: "TWO WEEKS.", sub: "The glow-up is real." },
  { days: 30, headline: "30 DAYS.", sub: "You're the main character now." },
];

const KEY = "vibecare:milestones-seen";

export default function MilestoneToast({ streak }: { streak: number }) {
  const [active, setActive] = useState<typeof MILESTONES[number] | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen: number[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    // pick the highest milestone we've crossed but haven't celebrated yet
    const newlyHit = MILESTONES.filter((m) => streak >= m.days && !seen.includes(m.days));
    if (newlyHit.length === 0) return;
    const top = newlyHit[newlyHit.length - 1];
    setActive(top);
    // mark all crossed milestones as seen so we don't stack toasts forever
    const updated = [...new Set([...seen, ...newlyHit.map((m) => m.days)])];
    localStorage.setItem(KEY, JSON.stringify(updated));
  }, [streak]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
      onClick={() => setActive(null)}
    >
      <div
        className="bg-hot text-black p-8 sm:p-10 max-w-lg w-full text-center relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "milestoneIn 400ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}
      >
        <Confetti />
        <div className="relative">
          <div className="font-mono text-xs uppercase tracking-widest font-extrabold mb-4">
            ⭐ Milestone unlocked
          </div>
          <div className="display text-5xl sm:text-6xl">{active.headline}</div>
          <div className="display text-lg mt-3">{active.sub}</div>
          <button
            onClick={() => setActive(null)}
            className="btn bg-black text-hot rounded-none uppercase font-extrabold mt-8"
          >
            Iconic. Continue →
          </button>
        </div>
      </div>
      <style>{`
        @keyframes milestoneIn {
          from { opacity: 0; transform: scale(0.85); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes drop {
          to { transform: translateY(120%) rotate(720deg); }
        }
      `}</style>
    </div>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 24 });
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((_, i) => {
        const left = (i * 100) / pieces.length + Math.random() * 4;
        const delay = Math.random() * 0.4;
        const duration = 1.6 + Math.random() * 1.4;
        const colors = ["#000", "#c0ff3e", "#ffd24a", "#5a82ff"];
        const color = colors[i % colors.length];
        const size = 6 + Math.floor(Math.random() * 8);
        return (
          <span
            key={i}
            className="absolute"
            style={{
              top: "-20px",
              left: `${left}%`,
              width: `${size}px`,
              height: `${size + 4}px`,
              background: color,
              animation: `drop ${duration}s ${delay}s linear forwards`,
            }}
          />
        );
      })}
    </div>
  );
}
