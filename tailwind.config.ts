import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

/** Colours read CSS variables (see globals.css) so light and dark mode share one set of class names. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-text)"],
        display: ["var(--font-display)"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        fill: token("fill"),
        ink: token("ink"),
        muted: token("muted"),
        accent: token("accent"),
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -12px rgb(0 0 0 / 0.12)",
        lift: "0 2px 4px rgb(0 0 0 / 0.06), 0 18px 40px -16px rgb(0 0 0 / 0.28)",
        device: "0 1px 0 rgb(255 255 255 / 0.6) inset, 0 40px 80px -30px rgb(20 18 40 / 0.35), 0 12px 30px -18px rgb(20 18 40 / 0.25)",
      },
      keyframes: {
        wave: {
          "0%, 100%": { height: "20%" },
          "50%": { height: "85%" },
        },
        caret: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        halo: {
          "0%": { transform: "scale(0.92)", opacity: "0.55" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
        rise: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        wave: "wave 0.9s ease-in-out infinite",
        caret: "caret 1s steps(1) infinite",
        halo: "halo 2.8s cubic-bezier(0.2, 0.6, 0.3, 1) infinite",
        rise: "rise 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both",
      },
    },
  },
  plugins: [
    // `standalone:` styles apply only when Hoshiyar runs as an installed app (Home Screen, Dock).
    plugin(({ addVariant }) => {
      addVariant("standalone", "@media (display-mode: standalone)");
    }),
  ],
};
export default config;
