"use client";
import { useEffect, useState } from "react";

interface DeltaEvent {
  value: number;
  key: number;
}

export default function ScoreDelta({ score }: { score: number | undefined }) {
  const [event, setEvent] = useState<DeltaEvent | null>(null);
  const [prev, setPrev] = useState<number | undefined>(score);

  useEffect(() => {
    if (score === undefined) return;
    if (prev !== undefined && score !== prev) {
      setEvent({ value: score - prev, key: Date.now() });
    }
    setPrev(score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score]);

  useEffect(() => {
    if (!event) return;
    const t = setTimeout(() => setEvent(null), 1400);
    return () => clearTimeout(t);
  }, [event]);

  if (!event || event.value === 0) return null;

  const positive = event.value > 0;
  return (
    <div
      key={event.key}
      className={`pointer-events-none absolute -top-2 right-2 sm:right-4 font-extrabold text-2xl select-none ${
        positive ? "text-thrive" : "text-villain"
      }`}
      style={{
        animation: "rise 1.3s cubic-bezier(0.2, 0.6, 0.2, 1) forwards",
        textShadow: "0 2px 12px rgba(0,0,0,0.5)",
      }}
    >
      {positive ? "+" : ""}
      {event.value} vibe
      <style>{`
        @keyframes rise {
          0%   { transform: translateY(0); opacity: 0; }
          15%  { transform: translateY(-6px); opacity: 1; }
          85%  { transform: translateY(-32px); opacity: 1; }
          100% { transform: translateY(-44px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
