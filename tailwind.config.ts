import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#ffffff",
        bg: "#000000",
        panel: "#0d0d0d",
        line: "#1c1c1c",
        muted: "#8a8a8a",
        // one loud accent
        hot: "#ff2d6f",
        // archetype solids (one per archetype, no gradients)
        thrive: "#c0ff3e",
        mid: "#ffd24a",
        npc: "#9a9a9a",
        villain: "#ff3b3b",
        flop: "#5a82ff",
        cream: "#f4ead8",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Inter",
          "Roboto",
          "sans-serif",
        ],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
    },
  },
  plugins: [],
};

export default config;
