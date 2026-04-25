"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/today", label: "Today" },
  { href: "/vibe-check", label: "Check" },
  { href: "/insights", label: "Insights" },
  { href: "/wrapped", label: "Wrapped" },
  { href: "/buddy", label: "Buddy" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="sticky top-0 z-30 bg-bg border-b border-line">
      <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between">
        <Link href="/" className="font-extrabold tracking-tightest text-lg leading-none">
          VIBECARE<span className="text-hot">.</span>
        </Link>
        <div className="flex gap-1 text-xs uppercase tracking-widest font-bold">
          {links.map((l) => {
            const active = path === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-2 transition ${
                  active ? "text-ink border-b-2 border-hot" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
