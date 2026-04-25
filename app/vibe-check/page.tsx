"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useVibeStore } from "@/lib/store";
import { isoDate } from "@/lib/scoring";
import { Energy, Mood, Stress } from "@/lib/types";
import BackButton from "@/components/BackButton";

const MOODS: { v: Mood; emoji: string; label: string }[] = [
  { v: 1, emoji: "💀", label: "dead inside" },
  { v: 2, emoji: "😩", label: "rough" },
  { v: 3, emoji: "😐", label: "mid" },
  { v: 4, emoji: "🙂", label: "good" },
  { v: 5, emoji: "✨", label: "thriving" },
];
const ENERGIES: Energy[] = ["low", "medium", "high"];
const STRESSES: Stress[] = ["chill", "a little", "a lot", "send help"];

export default function VibeCheckPage() {
  const { setVibeCheck } = useVibeStore();
  const router = useRouter();
  const [mood, setMood] = useState<Mood>(3);
  const [energy, setEnergy] = useState<Energy>("medium");
  const [stress, setStress] = useState<Stress>("a little");
  const [sleepHours, setSleepHours] = useState(7);
  const [step, setStep] = useState(0);

  const submit = () => {
    setVibeCheck({ date: isoDate(), mood, energy, stress, sleepHours });
    router.push("/today");
  };

  const steps = [
    {
      title: "HOW'S THE MOOD?",
      sub: "One emoji. No overthinking.",
      ui: (
        <div className="grid grid-cols-5 gap-0 border border-line">
          {MOODS.map((m, i) => (
            <button
              key={m.v}
              onClick={() => {
                setMood(m.v);
                setStep(1);
              }}
              className={`p-4 text-center transition ${
                mood === m.v ? "bg-hot text-black" : "bg-panel text-ink hover:bg-line"
              } ${i < MOODS.length - 1 ? "border-r border-line" : ""}`}
            >
              <div className="text-4xl">{m.emoji}</div>
              <div className="text-[10px] uppercase tracking-widest font-bold mt-2">{m.label}</div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "ENERGY LEVEL?",
      sub: "Be honest, no one's watching.",
      ui: (
        <div className="grid grid-cols-3 gap-0 border border-line">
          {ENERGIES.map((e, i) => (
            <button
              key={e}
              onClick={() => {
                setEnergy(e);
                setStep(2);
              }}
              className={`p-6 text-center transition uppercase font-extrabold tracking-wide ${
                energy === e ? "bg-thrive text-black" : "bg-panel text-ink hover:bg-line"
              } ${i < ENERGIES.length - 1 ? "border-r border-line" : ""}`}
            >
              {e}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "STRESS LEVEL?",
      sub: 'Last option triggers support mode automatically.',
      ui: (
        <div className="grid grid-cols-2 gap-0 border border-line">
          {STRESSES.map((s, i) => (
            <button
              key={s}
              onClick={() => {
                setStress(s);
                setStep(3);
              }}
              className={`p-6 text-center transition uppercase font-extrabold tracking-wide ${
                stress === s
                  ? s === "send help"
                    ? "bg-villain text-white"
                    : "bg-mid text-black"
                  : "bg-panel text-ink hover:bg-line"
              } ${i % 2 === 0 ? "border-r border-line" : ""} ${i < 2 ? "border-b border-line" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "HOURS OF SLEEP?",
      sub: "Round up if you must.",
      ui: (
        <div className="panel-flat">
          <div className="display text-7xl text-center">{sleepHours}h</div>
          <input
            type="range"
            min={0}
            max={12}
            step={0.5}
            value={sleepHours}
            onChange={(e) => setSleepHours(parseFloat(e.target.value))}
            className="w-full mt-6 accent-hot"
          />
          <div className="flex justify-between text-xs font-mono uppercase text-muted mt-2">
            <span>0</span>
            <span>6</span>
            <span>12</span>
          </div>
          <button onClick={submit} className="btn-loud w-full mt-8">
            Calculate my vibe →
          </button>
        </div>
      ),
    },
  ];

  const cur = steps[step];
  return (
    <div className="space-y-8 max-w-2xl">
      {step === 0 && <BackButton />}
      {step === 0 && (
        <Link
          href="/vibe-check/text"
          className="font-mono text-xs uppercase tracking-widest text-muted hover:text-hot block"
        >
          🎙 Or just tell us in words →
        </Link>
      )}
      <div className="grid grid-cols-4 gap-1">
        {steps.map((_, i) => (
          <div key={i} className={`h-1 ${i <= step ? "bg-hot" : "bg-line"}`} />
        ))}
      </div>
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-muted">
          Vibe check · {step + 1}/4
        </div>
        <h1 className="display-lg mt-2">{cur.title}</h1>
        <p className="text-muted mt-3">{cur.sub}</p>
      </div>
      {cur.ui}
      {step > 0 && (
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} className="btn-ghost w-full">
          ← Back
        </button>
      )}
    </div>
  );
}
