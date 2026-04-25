"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";

export default function Welcome() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("vibecare:onboarded") === "true") {
      router.replace("/vibe-check");
    }
  }, [router]);

  const accept = () => {
    localStorage.setItem("vibecare:onboarded", "true");
  };

  return (
    <div className="space-y-12 max-w-3xl">
      <BackButton />

      <header>
        <div className="font-mono text-xs text-hot uppercase tracking-widest">/ Welcome</div>
        <h1 className="display-xl mt-3">HEY.</h1>
      </header>

      <div className="space-y-7 text-xl sm:text-2xl font-bold leading-snug">
        <p>So you downloaded a wellness app.</p>
        <p>Bold move.</p>

        <div className="rule" />

        <p className="text-muted">
          We&apos;re not gonna lecture you about hydration. We&apos;re not gonna tell you breathing is{" "}
          <span className="text-ink">important</span>. You know.
        </p>

        <p>
          The deal: tell us how you&apos;re feeling. We tell you what kind of{" "}
          <span className="text-hot">mess</span> you are today. Then we roast you, gently, into being slightly less of a mess.
        </p>

        <p>
          If you&apos;re having a bad day, <span className="text-thrive">we shut up.</span> No questions. No
          breathing exercises shoved in your face. Just warmth and one breath at a time.
        </p>

        <div className="rule" />

        <p className="text-muted">That&apos;s it. That&apos;s the app.</p>
        <p>Cool? Cool.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/vibe-check" onClick={accept} className="btn-loud">
          I get it, let&apos;s go →
        </Link>
        <Link href="/vibe-check/text" onClick={accept} className="btn-ghost">
          Or just tell me in words
        </Link>
      </div>

      <footer className="font-mono text-xs uppercase tracking-widest text-muted">
        FYI · we never share your data. We barely look at it ourselves.
      </footer>
    </div>
  );
}
