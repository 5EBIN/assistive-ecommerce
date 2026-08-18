import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        blue: {
          DEFAULT: "#0562B0",
          dark: "#034a87",
          tint: "#eaf2fa",
        },
        ink: "#1d2630",
        muted: "#6b7785",
        faint: "#9aa3ae",
        sale: "#e23744",
        line: {
          DEFAULT: "#e4e8ee",
          soft: "#eef1f5",
        },
        accent: {
          green: "#1ba672",
          amber: "#f5a623",
        },
        sidebar: {
          DEFAULT: "#0e1c2b",
          text: "#aeb9c5",
          hover: "#17283a",
          border: "#1b2c3e",
        },
      },
    },
  },
  plugins: [],
};

export default config;
