"use client";

import { useEffect, useState } from "react";

type Perm = "default" | "granted" | "denied";

export function fireNotification(title: string, body: string): void {
  if (typeof window === "undefined") return;
  if (!("Notification" in window)) return;
  if (window.Notification.permission !== "granted") return;
  try {
    new window.Notification(title, {
      body,
      icon: "/favicon.ico",
      tag: "vibecare",
    });
  } catch {
    // never throw
  }
}

export default function NotificationToggle() {
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [perm, setPerm] = useState<Perm>("default");

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && "Notification" in window) {
      setSupported(true);
      setPerm(window.Notification.permission as Perm);
    }
  }, []);

  if (!mounted) return null;

  if (!supported) {
    return (
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        your browser doesn&apos;t support notifications
      </p>
    );
  }

  const handleEnable = async (): Promise<void> => {
    try {
      const result = await window.Notification.requestPermission();
      const next = result as Perm;
      setPerm(next);
      if (next === "granted") {
        fireNotification(
          "VIBECARE.",
          "Notifications enabled. Prepare to be roasted."
        );
      }
    } catch {
      // swallow
    }
  };

  const handleTest = (): void => {
    fireNotification("VIBECARE.", "Test ping. You are seen.");
  };

  if (perm === "granted") {
    return (
      <div className="flex items-center gap-3">
        <span className="pill">🔔 NOTIFICATIONS ON</span>
        <button
          type="button"
          onClick={handleTest}
          className="font-mono text-xs uppercase tracking-widest text-hot underline"
        >
          test it
        </button>
      </div>
    );
  }

  if (perm === "denied") {
    return (
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        notifications blocked — enable them in your browser settings
      </p>
    );
  }

  return (
    <button type="button" onClick={handleEnable} className="btn-ghost px-4 py-2">
      🔔 Enable notifications
    </button>
  );
}
