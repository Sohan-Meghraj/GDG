"use client";
import { useRouter } from "next/navigation";

export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  const onBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallback);
    }
  };
  return (
    <button
      onClick={onBack}
      className="font-mono text-xs uppercase tracking-widest text-muted hover:text-ink transition flex items-center gap-2"
    >
      <span aria-hidden>←</span> Back
    </button>
  );
}
