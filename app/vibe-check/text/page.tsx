"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import { useVibeStore } from "@/lib/store";
import { isoDate } from "@/lib/scoring";
import { Energy, Mood, Stress, VibeCheck } from "@/lib/types";

const EXAMPLES = [
  "slept like 4 hours, work meetings all day, kinda crashing out",
  "actually rested last night, hit the gym, feeling good",
  "stressed beyond belief, can't focus, didn't sleep",
  "mid day. nothing happened. nothing's wrong. nothing's right.",
];

export default function TextVibeCheck() {
  const router = useRouter();
  const { setVibeCheck } = useVibeStore();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState<VibeCheck | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef<unknown>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR =
      (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    setSpeechSupported(!!SR);
  }, []);

  const toggleListen = () => {
    if (typeof window === "undefined") return;
    const SR =
      (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SR) return;

    if (listening && recRef.current) {
      (recRef.current as { stop: () => void }).stop();
      return;
    }

    const rec = new (SR as new () => unknown)() as {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      start: () => void;
      stop: () => void;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: (e: unknown) => void;
      onend: () => void;
    };
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = true;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const result = e.results[i] as ArrayLike<{ transcript: string }> & { isFinal?: boolean };
        const transcript = result[0].transcript;
        if (result.isFinal) finalText += transcript + " ";
        else interim += transcript;
      }
      setText((finalText + interim).trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    setParsed(null);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "parse", context: { description: text } }),
      });
      const data = (await res.json()) as {
        parsed: { mood: Mood; energy: Energy; stress: Stress; sleepHours: number } | null;
        source: string;
        error?: string;
      };
      if (!data.parsed) {
        setError(data.error || "Couldn't parse that. Try a slightly longer description.");
        setBusy(false);
        return;
      }
      const check: VibeCheck = {
        date: isoDate(),
        mood: data.parsed.mood,
        energy: data.parsed.energy,
        stress: data.parsed.stress,
        sleepHours: data.parsed.sleepHours,
      };
      setParsed(check);
      setBusy(false);
    } catch {
      setError("Network error. Try again.");
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!parsed) return;
    setVibeCheck(parsed);
    router.push("/today");
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <BackButton />
      <header>
        <div className="font-mono text-xs uppercase tracking-widest text-hot">
          / Multimodal vibe check
        </div>
        <h1 className="display-lg mt-2">JUST TELL US.</h1>
        <p className="text-muted mt-3">
          Describe your day in a sentence or two. Or hit the mic and talk. The AI will figure out the rest.
        </p>
      </header>

      <div className="panel-flat">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. slept 5 hours, work was rough, kinda crashing out…"
          rows={4}
          className="w-full bg-transparent outline-none resize-none text-lg leading-snug placeholder:text-muted/60"
        />

        <div className="flex flex-wrap items-center gap-2 mt-4">
          {speechSupported ? (
            <button
              onClick={toggleListen}
              className={`btn rounded-none uppercase ${
                listening ? "bg-villain text-white" : "bg-transparent text-ink border border-line"
              }`}
            >
              {listening ? "● recording — tap to stop" : "🎙 dictate"}
            </button>
          ) : (
            <span className="font-mono text-xs text-muted">voice input not supported in this browser</span>
          )}
          <button onClick={submit} disabled={busy || !text.trim()} className="btn-loud ml-auto">
            {busy ? "parsing…" : "Read my vibe →"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setText(ex)}
            className="font-mono text-[11px] uppercase tracking-widest text-muted hover:text-ink border border-line px-3 py-1.5 transition"
          >
            try: &ldquo;{ex.slice(0, 36)}{ex.length > 36 ? "…" : ""}&rdquo;
          </button>
        ))}
      </div>

      {error && (
        <div className="panel-flat border-villain text-villain font-bold">{error}</div>
      )}

      {parsed && (
        <div className="panel-flat space-y-4">
          <div className="font-mono text-xs uppercase tracking-widest text-hot">
            / Gemini understood you as
          </div>
          <div className="grid grid-cols-2 gap-0 border border-line">
            <ParsedField label="Mood" value={["dead", "rough", "mid", "good", "thriving"][parsed.mood - 1]} />
            <ParsedField label="Energy" value={parsed.energy} border />
            <ParsedField label="Stress" value={parsed.stress} top />
            <ParsedField label="Sleep" value={`${parsed.sleepHours}h`} top border />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={confirm} className="btn-loud">
              Looks right · calculate my vibe →
            </button>
            <button onClick={() => setParsed(null)} className="btn-ghost">
              Re-describe
            </button>
            <Link href="/vibe-check" className="btn-ghost">
              Use the tap form instead
            </Link>
          </div>
        </div>
      )}

      <div className="rule" />
      <Link href="/vibe-check" className="font-mono text-xs uppercase tracking-widest text-muted hover:text-ink">
        ← Switch to tap-based vibe check
      </Link>
    </div>
  );
}

function ParsedField({ label, value, top, border }: { label: string; value: string; top?: boolean; border?: boolean }) {
  return (
    <div
      className={`p-4 ${top ? "border-t border-line" : ""} ${border ? "border-l border-line" : ""}`}
    >
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted">{label}</div>
      <div className="display text-xl mt-1 capitalize">{value}</div>
    </div>
  );
}
