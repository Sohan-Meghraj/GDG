import Link from "next/link";
import { ARCHETYPES } from "@/lib/scoring";
import { HABITS } from "@/lib/types";

const STEPS: [string, string][] = [
  ["01", "Tell the app how you're feeling. 60 seconds. Four taps."],
  ["02", "Get a score out of 100 and an archetype. Today you're a Main Character. Tomorrow, NPC Energy."],
  ["03", "Tap to log five habits — water, sleep, movement, screen breaks, mindfulness."],
  ["04", "Skip a habit and your phone roasts you. Have a rough day and the roasting stops automatically."],
  ["05", "Sunday: a Wrapped card you can post. After 7 days: AI insights find patterns you missed."],
];

const PERSONALITY_SAMPLES = [
  ["water", "Plants are thriving. You? Dehydrated. Fix it."],
  ["sleep", "It's 2am and you're doom-scrolling. Your future self is already disappointed."],
  ["movement", "You've moved less than a houseplant today. At least a houseplant has an excuse."],
  ["screen", "Your eyes have been staring at a screen for 3 hours. They filed a complaint."],
];

const SAFETY_SAMPLES = [
  "Hey, just checking in. How are you holding up?",
  "Whatever today is, you don't have to fix it all. One small thing is enough.",
  "It's okay to have a low day. Your streak is paused, not broken.",
];

const INSIGHTS_SAMPLES = [
  "You feel worse on days you sleep under 6 hours. Every. Single. Time.",
  "Your best vibes happen on days you move for at least 20 minutes.",
  "Screen breaks are your most skipped habit — and your stress spikes on those days.",
];

export default function Landing() {
  return (
    <div className="space-y-24">
      {/* HERO */}
      <section>
        <div className="pill mb-8">
          <span className="w-1.5 h-1.5 bg-hot" /> wellness, but make it personality
        </div>
        <h1 className="display-xl">
          CHECK<br />
          YOUR VIBE.<br />
          <span className="text-hot">FIX YOUR LIFE.</span>
        </h1>
        <p className="mt-8 text-lg sm:text-xl text-muted max-w-2xl leading-snug">
          A wellness app that talks like your funniest friend — and shuts up the second you actually need a hug.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/welcome" className="btn-loud">
            Start your first vibe check →
          </Link>
          <Link href="/today" className="btn-ghost">
            See the dashboard
          </Link>
        </div>
      </section>

      <div className="rule-thick" />

      {/* WHAT IS THIS */}
      <section>
        <SectionHead label="/ The deal" title={<>WAIT, WHAT DOES<br /><span className="text-hot">THIS ACTUALLY DO?</span></>} />
        <ol className="grid gap-0 border border-line">
          {STEPS.map(([n, t], i) => (
            <li
              key={n}
              className={`flex gap-6 p-6 ${i < STEPS.length - 1 ? "border-b border-line" : ""}`}
            >
              <div className="font-mono text-sm text-hot pt-1 shrink-0">{n}</div>
              <div className="display text-xl sm:text-2xl leading-tight">{t}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* WHAT IT SOUNDS LIKE — example messages */}
      <section>
        <SectionHead
          label="/ What it sounds like"
          title={<>NO LECTURES.<br />JUST <span className="text-hot">ENERGY.</span></>}
          sub="These are real outputs from the app. Personality agent talks like this. Safety agent talks like that."
        />

        <div className="space-y-3">
          {PERSONALITY_SAMPLES.map(([habit, text]) => (
            <MessageCard
              key={text}
              tag="Personality agent"
              meta={`missed: ${habit}`}
              tone="loud"
              text={text}
            />
          ))}
          {SAFETY_SAMPLES.map((text) => (
            <MessageCard
              key={text}
              tag="Safety agent"
              meta="low mood detected"
              tone="soft"
              text={text}
            />
          ))}
          {INSIGHTS_SAMPLES.map((text) => (
            <MessageCard
              key={text}
              tag="Insights agent"
              meta="after 7 days of data"
              tone="info"
              text={text}
            />
          ))}
        </div>
      </section>

      {/* AGENTS */}
      <section>
        <SectionHead
          label="/ How it works under the hood"
          title={<>THREE AGENTS.<br /><span className="text-hot">ONE BRAIN.</span></>}
          sub="The app isn't one chatbot — it's three small ones working together, each with a specific job."
        />
        <div className="grid gap-0 border border-line">
          <AgentRow
            n="01"
            name="Personality"
            role="Writes the roasts"
            does="Reads your vibe + which habit you skipped, then writes one funny line. Never repeats. Never mean."
            example="Your water bottle is collecting dust like it's in a museum. One glass. Now."
          />
          <AgentRow
            n="02"
            name="Insights"
            role="Spots the patterns"
            does="After 7 days, looks at every check-in and finds the connection between your mood and your habits. Connects dots you didn't see."
            example="You feel worse on days you sleep under 6 hours. Every. Single. Time."
            border
          />
          <AgentRow
            n="03"
            name="Safety"
            role="Knows when to stop"
            does="Watches every vibe check. If your mood drops or stress spikes, it kills the sarcasm and switches to support mode. Silently. Streak stays paused, not broken."
            example="It's okay to have a low day. Your streak is paused, not broken."
            border
          />
        </div>
      </section>

      {/* ARCHETYPES — range as hero, no emoji clutter */}
      <section>
        <SectionHead
          label="/ Six archetypes"
          title={<>WHO ARE YOU<br /><span className="text-hot">TODAY?</span></>}
          sub="Your day's mood, energy, stress, and sleep collapse into a single score from 0–100. Where you land decides who you are."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0">
          {ARCHETYPES.map((a, i) => {
            const isLightFg = a.fg === "#000000";
            return (
              <div
                key={a.name}
                className={`p-6 min-h-[220px] flex flex-col justify-between ${
                  i % 3 !== 2 ? "lg:border-r lg:border-black" : ""
                } ${i < 3 ? "lg:border-b lg:border-black" : ""} ${
                  i % 2 === 0 ? "sm:border-r sm:border-black lg:border-r" : ""
                } ${i < 4 ? "sm:border-b sm:border-black lg:border-b" : ""}`}
                style={{ background: a.bg, color: a.fg }}
              >
                <div>
                  <div className={`font-mono text-xs uppercase ${isLightFg ? "opacity-60" : "opacity-70"}`}>
                    Tier {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="display text-5xl mt-3 leading-none">
                    {a.range[0]}–{a.range[1]}
                  </div>
                </div>
                <div>
                  <div className="display text-2xl mt-6 leading-tight">{a.name.toUpperCase()}</div>
                  <div className="text-sm font-semibold mt-1 opacity-80">{a.vibe}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HABITS */}
      <section>
        <SectionHead
          label="/ Five habits, no overload"
          title={<>THE ONLY ONES<br /><span className="text-hot">THAT MATTER.</span></>}
        />
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-0 border border-line">
          {HABITS.map((h, i) => (
            <div
              key={h.id}
              className={`p-6 ${i < HABITS.length - 1 ? "sm:border-r sm:border-line border-b sm:border-b-0 border-line" : ""}`}
            >
              <div className="font-mono text-xs text-muted">
                0{i + 1}
              </div>
              <div className="display text-xl mt-3">{h.label.toUpperCase()}</div>
              <div className="font-mono text-xs text-muted mt-2">
                target · {h.target} {h.unit}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CLOSING */}
      <section className="bg-hot text-black p-10 sm:p-16">
        <h2 className="display-lg">
          YOUR VILLAIN ORIGIN STORY<br />STARTS TODAY.
        </h2>
        <p className="mt-6 max-w-md text-base sm:text-lg font-medium">
          One vibe check. One streak. One archetype that says it all.
        </p>
        <div className="mt-8 flex gap-3 flex-wrap">
          <Link
            href="/welcome"
            className="btn bg-black text-hot rounded-none uppercase font-extrabold"
          >
            Do my first vibe check →
          </Link>
          <Link
            href="/today"
            className="btn bg-transparent text-black border-2 border-black rounded-none uppercase font-extrabold"
          >
            Skip to dashboard
          </Link>
        </div>
      </section>

      <footer className="font-mono text-xs uppercase tracking-widest text-muted text-center pt-4">
        VIBECARE<span className="text-hot">.</span> · CHECK YOUR VIBE · FIX YOUR LIFE
      </footer>
    </div>
  );
}

function SectionHead({
  label,
  title,
  sub,
}: {
  label: string;
  title: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="mb-8">
      <div className="font-mono text-xs uppercase tracking-widest text-muted mb-3">{label}</div>
      <h2 className="display-lg">{title}</h2>
      {sub && <p className="text-muted mt-4 max-w-2xl leading-snug">{sub}</p>}
    </div>
  );
}

function MessageCard({
  tag,
  meta,
  text,
  tone,
}: {
  tag: string;
  meta: string;
  text: string;
  tone: "loud" | "soft" | "info";
}) {
  const styles =
    tone === "loud"
      ? { bar: "bg-hot text-black", body: "bg-panel border-line" }
      : tone === "soft"
      ? { bar: "bg-cream text-black", body: "bg-panel border-line" }
      : { bar: "bg-thrive text-black", body: "bg-panel border-line" };
  return (
    <div className={`flex gap-0 border ${styles.body}`}>
      <div className={`${styles.bar} px-3 py-3 sm:py-5 font-mono text-[10px] uppercase tracking-widest font-extrabold writing-vertical hidden sm:flex items-center justify-center`} style={{ writingMode: "vertical-rl" as const, transform: "rotate(180deg)", letterSpacing: "0.2em" }}>
        {tag}
      </div>
      <div className={`${styles.bar} sm:hidden px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest font-extrabold`}>
        {tag} · {meta}
      </div>
      <div className="p-5 flex-1">
        <div className="font-mono text-[10px] uppercase tracking-widest text-muted hidden sm:block">
          {meta}
        </div>
        <div className="display text-lg sm:text-xl leading-snug mt-2">&ldquo;{text}&rdquo;</div>
      </div>
    </div>
  );
}

function AgentRow({
  n,
  name,
  role,
  does,
  example,
  border,
}: {
  n: string;
  name: string;
  role: string;
  does: string;
  example: string;
  border?: boolean;
}) {
  return (
    <div className={`grid grid-cols-1 lg:grid-cols-[80px_1fr_1fr] ${border ? "border-t border-line" : ""}`}>
      <div className="p-6 font-mono text-sm text-hot lg:border-r lg:border-line">{n}</div>
      <div className="p-6 lg:border-r lg:border-line">
        <div className="display text-2xl">{name.toUpperCase()}</div>
        <div className="text-xs uppercase tracking-widest text-hot mt-1">{role}</div>
        <p className="mt-4 text-sm leading-snug text-ink/90">{does}</p>
      </div>
      <div className="p-6 bg-panel">
        <div className="font-mono text-[10px] uppercase tracking-widest text-muted mb-2">
          Sample output
        </div>
        <div className="display text-base sm:text-lg leading-snug">&ldquo;{example}&rdquo;</div>
      </div>
    </div>
  );
}
