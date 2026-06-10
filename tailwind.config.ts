import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F4ED", // warm paper
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#1B1A22", // near-black, warm
          soft: "#46434F",
          faint: "#8A8794",
        },
        line: "#E7E1D5", // hairline / warm border
        accent: {
          DEFAULT: "#4B3F9E", // ink indigo
          soft: "#6B5FC4",
          wash: "#EFEBFB",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(27,26,34,0.04), 0 8px 24px -16px rgba(27,26,34,0.18)",
        lift: "0 2px 6px rgba(27,26,34,0.06), 0 18px 40px -24px rgba(27,26,34,0.30)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "draw-line": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "draw-line": "draw-line 0.8s cubic-bezier(0.22,1,0.36,1) 0.3s both",
      },
    },
  },
  plugins: [],
} satisfies Config;
