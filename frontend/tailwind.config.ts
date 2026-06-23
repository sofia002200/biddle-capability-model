import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#EFEAE0",
          raised: "#F8F4EB",
          edge: "#E5DECF",
        },
        ink: {
          DEFAULT: "#161514",
          soft: "#3A3835",
          muted: "#807366",
        },
        rule: "#C7BFAF",
        accent: {
          DEFAULT: "#6B2D2D",
          soft: "#8E4A48",
        },
        signal: {
          green: "#5A6B47",
          amber: "#A88200",
          orange: "#B5552B",
          red: "#9B3625",
        },
      },
      fontFamily: {
        display: ['"Newsreader"', 'ui-serif', 'Georgia', 'serif'],
        body: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        smallcaps: '0.18em',
      },
    },
  },
  plugins: [],
};

export default config;
