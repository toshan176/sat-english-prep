import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      colors: {
        ink: {
          50: "#f7f8fa",
          100: "#eef0f4",
          200: "#d5dae3",
          300: "#aeb8c8",
          400: "#8290a8",
          500: "#637289",
          600: "#4e5b71",
          700: "#404a5c",
          800: "#373f4e",
          900: "#313742",
          950: "#1e2229",
        },
        accent: {
          DEFAULT: "#3b6cff",
          muted: "#6b8cff",
          dark: "#2547cc",
        },
        success: "#16a34a",
        warn: "#ca8a04",
        danger: "#dc2626",
      },
      boxShadow: {
        card: "0 1px 3px rgb(0 0 0 / 0.06), 0 8px 24px rgb(0 0 0 / 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
