"use client";
import { useEffect, useState } from "react";
import { useVibeStore } from "@/lib/store";
import { habitCompletion } from "@/lib/scoring";
import BackButton from "@/components/BackButton";

export default function InsightsPage() {
  const { hydrated, days } = useVibeStore();
  const [insights, setInsights] = useState<string[]>([]);
  const [source, setSource] = useState<"gemini" | "fallback" | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const last7 = days.slice(-7).map((d) => ({
        date: d.date,
        vibeScore: d.vibeScore,
        mood: d.check?.mood,
        stress: d.check?.stress,
        energy: d.check?.energy,
        sleep: d.check?.sleepHours,
        habits: d.habits,
        habitCompletion: Math.round(habitCompletion(d.habits) * 100),
      }));
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "insights", context: { last7 } }),
      });
      const data = (await res.json()) as { insights: string[]; source: "gemini" | "fallback" };
      setInsights(data.insights);
      setSource(data.source);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hydrated && days.length >= 1) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return (
    <div className="space-y-8">
      <BackButton />
      <header>
        <div className="font-mono text-xs uppercase tracking-widest text-muted">/ Insights agent</div>
        <h1 className="display-lg mt-2">WHAT YOUR DATA<br /><span className="text-hot">IS WHISPERING.</span></h1>
        <p className="text-muted mt-3 max-w-xl">
          Patterns across mood, sleep, and habits. After 7 days of data, this gets eerily accurate.
        </p>
      </header>

      <div className="flex gap-2 flex-wrap items-center">
        <button className="btn-loud" onClick={run} disabled={loading}>
          {loading ? "analyzing…" : "Re-run insights"}
        </button>
        {source && (
          <span className="pill">
            source: <b className="text-hot">{source}</b>
          </span>
        )}
        <span className="pill">days of data: {days.length}</span>
      </div>

      {days.length === 0 && (
        <div className="panel-flat text-muted">
          No data yet. Do a vibe check or seed a demo week from the dashboard.
        </div>
      )}

      <div className="grid gap-0 border border-line">
        {insights.map((t, i) => (
          <div
            key={i}
            className={`p-6 ${i < insights.length - 1 ? "border-b border-line" : ""}`}
          >
            <div className="font-mono text-xs uppercase tracking-widest text-hot">
              insight {String(i + 1).padStart(2, "0")}
            </div>
            <div className="display text-xl sm:text-2xl mt-3 leading-tight">{t}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
