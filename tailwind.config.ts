import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm ivory & refined editorial palette
        canvas: {
          DEFAULT: "#F7F5F0",
          subtle: "#EFECE5",
          panel: "#FFFFFF",
          card: "#FBF9F5",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          hover: "#F7F5F0",
          border: "#E4E0D8",
          muted: "#EFECE5",
        },
        // Restrained deep forest green primary accent
        accent: {
          DEFAULT: "#1B4332",
          glow: "#2D6A4F",
          hover: "#143326",
          soft: "#EBF2EE",
          teal: "#1B4332",
          emerald: "#2D6A4F",
        },
        // Deep charcoal & warm neutral ink
        ink: {
          DEFAULT: "#181A1F",
          muted: "#525760",
          subtle: "#7B808A",
          faint: "#A0A5AE",
          inverted: "#FFFFFF",
        },
        line: {
          subtle: "#EDEAE2",
          DEFAULT: "#E4E0D8",
          strong: "#CBC6BC",
          glow: "rgba(27, 67, 50, 0.2)",
        },
      },
      fontFamily: {
        display: [
          "Newsreader",
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
        sans: [
          "Plus Jakarta Sans",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      boxShadow: {
        hud: "0 8px 24px -6px rgba(24, 26, 31, 0.08), 0 1px 3px rgba(24, 26, 31, 0.04)",
        terminal: "0 14px 36px -12px rgba(24, 26, 31, 0.10), 0 0 0 1px #E4E0D8",
        card: "0 2px 10px -2px rgba(24, 26, 31, 0.05)",
        glow: "0 2px 8px rgba(27, 67, 50, 0.16)",
      },
    },
  },
  plugins: [],
} satisfies Config;
