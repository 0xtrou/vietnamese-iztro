import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Mutagen (Tứ Hóa) colors — semantic, fixed across light/dark
        mutagen: {
          loc: "#3B6D11",   // Lộc — wealth/fortune (green 600)
          quyen: "#185FA5", // Quyền — power (blue 600)
          khoa: "#BA7517",  // Khoa — fame (amber 400)
          ki: "#A32D2D",    // Kị — obstacle (red 600)
        },
        // Star category colors
        star: {
          purple: "#534AB7",
          coral: "#993C1D",
          teal: "#0F6E56",
          amber: "#854F0B",
          blue: "#0C447C",
          pink: "#993556",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        serif: ["ui-serif", "Georgia", "serif"],
      },
      borderRadius: {
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
    },
  },
  plugins: [],
};

export default config;
