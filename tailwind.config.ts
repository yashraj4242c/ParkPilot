import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Sunlit Aurora UI canvas & glass surfaces
        canvas: {
          DEFAULT: "#FAFBFD",
          subtle: "#F1F5F9",
          panel: "#FFFFFF",
          card: "#F8FAFC",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          hover: "#F8FAFC",
          border: "#E2E8F0",
          muted: "#F1F5F9",
        },
        // Vibrant travel & aurora accents
        accent: {
          DEFAULT: "#0284C7",
          glow: "#38BDF8",
          hover: "#0369A1",
          soft: "rgba(14, 165, 233, 0.10)",
          teal: "#0D9488",
          emerald: "#10B981",
          coral: "#FF5A5F",
          amber: "#F59E0B",
          violet: "#7C3AED",
        },
        // High-contrast editorial ink
        ink: {
          DEFAULT: "#0F172A",
          muted: "#475569",
          subtle: "#64748B",
          faint: "#94A3B8",
          inverted: "#FFFFFF",
        },
        line: {
          subtle: "#F1F5F9",
          DEFAULT: "#E2E8F0",
          strong: "#CBD5E1",
          glow: "rgba(14, 165, 233, 0.25)",
        },
      },
      fontFamily: {
        sans: [
          "Plus Jakarta Sans",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      boxShadow: {
        hud: "0 12px 32px -8px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04)",
        terminal: "0 20px 50px -12px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(226, 232, 240, 0.8)",
        card: "0 4px 20px -4px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.03)",
        glow: "0 8px 24px -4px rgba(2, 132, 199, 0.28)",
      },
      backgroundImage: {
        "grid-pattern": "radial-gradient(rgba(15, 23, 42, 0.045) 1px, transparent 1px)",
        "radar-radial": "radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.12) 0%, transparent 60%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
