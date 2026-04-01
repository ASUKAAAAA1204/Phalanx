import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        "phalanx-bg": "#090403",
        "phalanx-panel": "#170d09",
        "phalanx-panel-2": "#21140d",
        "phalanx-copper": "#d7b283",
        "phalanx-cyan": "#73ddff",
        "phalanx-cyan-soft": "#9cecff"
      },
      boxShadow: {
        cyan: "0 0 32px rgba(115, 221, 255, 0.15)",
        copper: "0 0 24px rgba(215, 178, 131, 0.12)"
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"]
      },
      backgroundImage: {
        "ark-grid": "linear-gradient(rgba(115,221,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(115,221,255,0.05) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
