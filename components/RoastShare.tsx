"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Reminder } from "@/lib/types";

export default function RoastShare({ r }: { r: Reminder }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const download = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: "#000000",
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `vibecare-roast-${Date.now()}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  const isSupport = r.tone === "support";

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-hot transition"
        title="Share as IG story card"
      >
        share →
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-auto"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-black border border-line p-5 max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="font-mono text-xs uppercase tracking-widest text-muted">
                / Share card preview
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-muted hover:text-ink text-xl leading-none"
                aria-label="close"
              >
                ×
              </button>
            </div>

            {/* The actual card that gets exported. 9:16 IG-story aspect, rendered to PNG. */}
            <div
              ref={cardRef}
              className="relative w-full bg-black text-white"
              style={{ aspectRatio: "9 / 16", padding: "32px" }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: isSupport ? "#f4ead8" : "#000000" }}
              />
              <div
                className="absolute inset-0 p-8 flex flex-col justify-between"
                style={{ color: isSupport ? "#000" : "#fff" }}
              >
                <div className="font-mono text-[11px] uppercase tracking-widest font-extrabold">
                  {isSupport ? "Safety agent" : "Personality agent"}
                </div>

                <div
                  className="font-extrabold leading-[0.95]"
                  style={{
                    fontSize: "clamp(28px, 6vw, 56px)",
                    letterSpacing: "-0.03em",
                  }}
                >
                  &ldquo;{r.text}&rdquo;
                </div>

                <div className="flex items-end justify-between">
                  <div
                    className="font-mono text-[11px] uppercase tracking-widest"
                    style={{ color: isSupport ? "#000" : "#fff", opacity: 0.6 }}
                  >
                    {r.habit !== "general" && `target · ${r.habit}`}
                  </div>
                  <div className="font-extrabold tracking-tight text-lg">
                    VIBECARE<span style={{ color: "#ff2d6f" }}>.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={download} disabled={busy} className="btn-loud flex-1">
                {busy ? "rendering…" : "Download PNG"}
              </button>
              <button onClick={() => setOpen(false)} className="btn-ghost">
                Cancel
              </button>
            </div>

            <div className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Tip — post to IG story, tag a friend who needs the roast.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
