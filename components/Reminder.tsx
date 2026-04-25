"use client";
import { Reminder as R } from "@/lib/types";
import RoastShare from "./RoastShare";

export default function ReminderCard({ r }: { r: R }) {
  const isSupport = r.tone === "support";
  return (
    <div
      className={`p-4 border ${
        isSupport ? "bg-cream text-black border-cream" : "bg-panel border-line"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 flex items-center justify-center text-lg shrink-0 ${
            isSupport ? "bg-black text-cream" : "bg-hot text-black"
          }`}
        >
          {isSupport ? "🫂" : "🎤"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div
              className={`text-[10px] uppercase tracking-widest font-extrabold ${
                isSupport ? "opacity-70" : "text-muted"
              }`}
            >
              {isSupport ? "Safety agent" : "Personality agent"} · {r.habit}
            </div>
            <RoastShare r={r} />
          </div>
          <div className="mt-1 leading-snug font-medium">{r.text}</div>
        </div>
      </div>
    </div>
  );
}
