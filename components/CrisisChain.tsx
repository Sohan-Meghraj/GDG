"use client";
import { useState } from "react";

const HELPLINES = [
  { region: "United States", name: "988 Suicide & Crisis Lifeline", contact: "988", href: "tel:988" },
  { region: "India", name: "iCall (TISS)", contact: "9152987821", href: "tel:+919152987821" },
  { region: "United Kingdom", name: "Samaritans", contact: "116 123", href: "tel:116123" },
  { region: "Australia", name: "Lifeline", contact: "13 11 14", href: "tel:131114" },
  { region: "Other", name: "International directory", contact: "findahelpline.com", href: "https://findahelpline.com" },
];

const SMS_BODY = "Hey — having a rough one. Could use you to just talk for a few minutes if you have time.";

export default function CrisisChain({ consecutiveLow }: { consecutiveLow: number }) {
  const [breathing, setBreathing] = useState(false);

  return (
    <div className="border-2 border-villain bg-cream text-black">
      <div className="bg-villain text-white px-5 py-2 font-mono text-xs uppercase tracking-widest font-extrabold">
        Safety agent · {consecutiveLow} low days in a row · this matters
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div>
          <div className="display text-2xl">YOU&apos;VE HAD A FEW HARD DAYS.</div>
          <p className="mt-2 text-sm font-medium opacity-80">
            We&apos;re going to drop the jokes for now. Three real options below — pick one, or none. There&apos;s no wrong move.
          </p>
        </div>

        {/* Option 1 — Breathing */}
        <div className="border border-black/30">
          <div className="flex items-center justify-between p-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest opacity-70">Option 01</div>
              <div className="display text-lg mt-1">A 90-SECOND BREATH</div>
              <div className="text-xs opacity-70 mt-1">4 in · 7 hold · 8 out · repeat 4 times</div>
            </div>
            <button
              onClick={() => setBreathing((v) => !v)}
              className="btn bg-black text-cream rounded-none uppercase text-sm py-2 px-3"
            >
              {breathing ? "stop" : "start"}
            </button>
          </div>
          {breathing && (
            <div className="border-t border-black/30 p-5 flex flex-col items-center gap-3">
              <div
                className="w-32 h-32 bg-black"
                style={{ animation: "breathe 11s ease-in-out infinite" }}
              />
              <div className="font-mono text-xs uppercase tracking-widest font-bold">
                In 4 · Hold 7 · Out 8
              </div>
              <style>{`
                @keyframes breathe {
                  0%   { transform: scale(0.6); }
                  36%  { transform: scale(1.15); }
                  63%  { transform: scale(1.15); }
                  100% { transform: scale(0.6); }
                }
              `}</style>
            </div>
          )}
        </div>

        {/* Option 2 — Text someone */}
        <div className="border border-black/30">
          <div className="p-4">
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-70">Option 02</div>
            <div className="display text-lg mt-1">TEXT SOMEONE YOU TRUST</div>
            <div className="text-xs opacity-70 mt-1">
              Pre-filled message you can edit before sending. You stay in control.
            </div>
            <div className="font-mono text-[11px] mt-3 p-3 bg-black/10 italic">
              &ldquo;{SMS_BODY}&rdquo;
            </div>
            <a
              href={`sms:?&body=${encodeURIComponent(SMS_BODY)}`}
              className="btn bg-black text-cream rounded-none uppercase text-sm py-2 px-3 mt-3"
            >
              Open texts →
            </a>
          </div>
        </div>

        {/* Option 3 — Real helpline */}
        <div className="border border-black/30">
          <div className="p-4">
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-70">Option 03</div>
            <div className="display text-lg mt-1">TALK TO A REAL HUMAN</div>
            <div className="text-xs opacity-70 mt-1">
              Free, confidential. They&apos;ve heard everything. They&apos;re trained for exactly this.
            </div>
            <div className="mt-3 grid gap-1.5">
              {HELPLINES.map((h) => (
                <a
                  key={h.region}
                  href={h.href}
                  target={h.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 p-3 border border-black/40 hover:bg-black hover:text-cream transition"
                >
                  <div>
                    <div className="font-extrabold uppercase text-sm">{h.region}</div>
                    <div className="text-xs opacity-70">{h.name}</div>
                  </div>
                  <div className="font-mono text-sm font-extrabold">{h.contact} →</div>
                </a>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs opacity-70 font-medium">
          Whatever you pick, your streak is paused. Not broken. We&apos;re here when you&apos;re ready.
        </p>
      </div>
    </div>
  );
}
