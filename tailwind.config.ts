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
        // Warm cream and ink, in the spirit of minimal dictation apps.
        ink: "#17161c",
        calm: { 50: "#faf7f1", 100: "#eee9df", 600: "#3b3946", 700: "#24232b", 800: "#17161c" },
      },
      keyframes: {
        pulsering: {
          "0%": { transform: "scale(1)", opacity: "0.55" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        wave: {
          "0%, 100%": { height: "20%" },
          "50%": { height: "85%" },
        },
        caret: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.6" },
          "50%": { transform: "scale(1.12)", opacity: "0.2" },
        },
      },
      animation: {
        wave: "wave 0.9s ease-in-out infinite",
        caret: "caret 1s steps(1) infinite",
        pulsering: "pulsering 1.4s ease-out infinite", breathe: "breathe 3s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
