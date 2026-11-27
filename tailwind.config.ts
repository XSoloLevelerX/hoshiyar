import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        body: ["1.25rem", { lineHeight: "1.6" }],
        heading: ["2rem", { lineHeight: "1.25" }],
      },
      colors: {
        ink: "#14213d",
        calm: { 50: "#f4f8fb", 100: "#e6eff6", 600: "#1d5f8a", 700: "#164b6e", 800: "#10394f" },
      },
      keyframes: {
        pulsering: {
          "0%": { transform: "scale(1)", opacity: "0.55" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.6" },
          "50%": { transform: "scale(1.12)", opacity: "0.2" },
        },
      },
      animation: { pulsering: "pulsering 1.4s ease-out infinite", breathe: "breathe 3s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
