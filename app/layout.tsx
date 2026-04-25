import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "VIBECARE — Check your vibe. Fix your life.",
  description: "Wellness for Gen Z. Habit tracking, mood awareness, AI roasts, real support.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Nav />
        <main className="max-w-5xl mx-auto px-5 py-8 pb-24">{children}</main>
      </body>
    </html>
  );
}
