import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/views/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef1ff",
          100: "#e0e4ff",
          200: "#c7cdfe",
          300: "#a5adfc",
          400: "#8288f8",
          500: "#4A6CF7",
          600: "#3b57e0",
          700: "#3346b8",
          800: "#2c3b93",
          900: "#283475",
        },
        ink: {
          900: "#1D2130",
          700: "#3B3F53",
          500: "#6B7280",
          300: "#A6ACC0",
        },
        surface: "#F5F6FA",
      },
      boxShadow: {
        card: "0 4px 24px 0 rgba(29, 33, 48, 0.06)",
        soft: "0 2px 10px 0 rgba(29, 33, 48, 0.05)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
