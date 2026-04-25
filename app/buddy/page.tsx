"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BackButton from "@/components/BackButton";
import { useVibeStore } from "@/lib/store";

type Buddy = {
  handle: string;
  vibeScore: number;
  streak: number;
  topHabit: string;
  matchedAt: number;
};

const HANDLES = [
  "PurpleCloud42",
  "MidnightFox",
  "SoftLaunch77",
  "NPCCore",
  "VillainEra09",
  "MainCharacter88",
  "ChaoticGood",
  "FlopGirl",
  "ThatOneGuy",
  "QuietRiot",
];

const HABITS = ["water", "sleep", "movement", "mindfulness"];
const STORAGE_KEY = "vibecare:buddy:v1";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function loadOrCreateBuddy(): Buddy {
  if (typeof window === "undefined") {
    return { handle: "—", vibeScore: 0, streak: 0, topHabit: "water", matchedAt: Date.now() };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Buddy;
  } catch {}
  const fresh: Buddy = {
    handle: pick(HANDLES),
    vibeScore: 50 + Math.floor(Math.random() * 31),
    streak: 2 + Math.floor(Math.random() * 8),
    topHabit: pick(HABITS),
    matchedAt: Date.now(),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

export default function BuddyPage() {
  const { today, days } = useVibeStore();

  const [buddy, setBuddy] = useState<Buddy | null>(null);
  const [rationale, setRationale] = useState<string>("");
  const [source, setSource] = useState<"gemini" | "fallback" | null>(null);
  const [loading, setLoading] = useState(true);
  const [nudgeSent, setNudgeSent] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    setBuddy(loadOrCreateBuddy());
  }, []);

  const userScore = today?.vibeScore ?? 0;

  const userStreak = useMemo(() => {
    let n = 0;
    const sorted = [...days].sort((a, b) => (a.date < b.date ? 1 : -1));
    for (const d of sorted) {
      if (d.check) n += 1;
      else break;
    }
    return n;
  }, [days]);

  const userTopHabit = "water";

  useEffect(() => {
    if (!buddy || fetchedRef.current) return;
    fetchedRef.current = true;
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "buddy",
            context: {
              a: { vibeScore: userScore, streak: userStreak, topHabit: userTopHabit, archetype: today?.archetype ?? null },
              b: { vibeScore: buddy.vibeScore, streak: buddy.streak, topHabit: buddy.topHabit, handle: buddy.handle },
            },
          }),
          signal: ctrl.signal,
        });
        const json = (await res.json()) as { text: string; source: "gemini" | "fallback" };
        setRationale(json.text);
        setSource(json.source);
      } catch {
        setRationale("Two souls trying their best — that's enough.");
        setSource("fallback");
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [buddy, userScore, userStreak, today?.archetype]);

  const dayIndex = useMemo(() => {
    if (!buddy) return 0;
    const elapsed = Math.floor((Date.now() - buddy.matchedAt) / (1000 * 60 * 60 * 24));
    return Math.max(0, Math.min(7, elapsed + 1));
  }, [buddy]);
  const challengeComplete = dayIndex >= 7 && buddy && Date.now() - buddy.matchedAt >= 7 * 86400000;

  function handleNudge() {
    setNudgeSent(true);
    window.setTimeout(() => setNudgeSent(false), 2000);
  }

  return (
    <main className="min-h-screen bg-black text-ink px-6 py-8 max-w-3xl mx-auto">
      <BackButton />

      <header className="mt-6">
        <div className="font-mono text-xs uppercase tracking-widest text-muted">/ Vibe Buddy</div>
        <h1 className="display display-xl mt-2">YOUR ACCOUNTABILITY TWIN.</h1>
        <p className="mt-3 text-muted max-w-xl">Anonymous, no chat, just shared progress for 7 days.</p>
      </header>

      <div className="rule-thick my-8" />

      <section className="panel-flat grid grid-cols-1 sm:grid-cols-2 gap-0">
        <div className="p-1 sm:pr-6 sm:border-r border-line">
          <div className="font-mono text-xs uppercase tracking-widest text-muted">/ You</div>
          <div className="display text-5xl mt-2">{userScore}</div>
          <div className="display text-lg mt-3">ANON · YOU</div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted mt-2">
            streak · {userStreak} days
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted mt-1">
            top habit · {userTopHabit}
          </div>
        </div>
        <div className="p-1 sm:pl-6 mt-6 sm:mt-0">
          <div className="font-mono text-xs uppercase tracking-widest text-muted">/ Buddy</div>
          <div className="display text-5xl mt-2">{buddy?.vibeScore ?? "—"}</div>
          <div className="display text-lg mt-3">{buddy?.handle ?? "MATCHING…"}</div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted mt-2">
            streak · {buddy?.streak ?? 0} days
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted mt-1">
            top habit · {buddy?.topHabit ?? "—"}
          </div>
        </div>
      </section>

      <section className="panel-flat bg-cream text-black mt-6">
        <div className="font-mono text-xs uppercase tracking-widest text-black/60">/ Why you two</div>
        <p className="display text-xl mt-3 leading-snug">
          {loading ? "thinking…" : rationale}
        </p>
        {source === "gemini" && !loading && (
          <div className="mt-4">
            <span className="pill">live · gemini</span>
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="font-mono text-xs uppercase tracking-widest text-muted">/ 7-day challenge</div>
        <div className="display text-3xl mt-2">
          {challengeComplete ? "CHALLENGE COMPLETE." : `DAY ${Math.min(dayIndex, 7)} / 7`}
        </div>
        <div className="flex gap-2 mt-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className={`w-10 h-10 ${i < dayIndex ? "bg-hot" : "border border-line"}`}
            />
          ))}
        </div>
      </section>

      <section className="mt-8 flex items-center gap-4 flex-wrap">
        <button onClick={handleNudge} className="btn-loud px-6 py-3">
          Nudge your buddy →
        </button>
        {nudgeSent && <span className="pill">sent · they&apos;ll feel the energy</span>}
      </section>

      <div className="rule my-10" />

      <footer className="font-mono text-xs uppercase tracking-widest text-muted pb-8">
        FYI · we never reveal identities. Just vibes.
      </footer>
    </main>
  );
}
