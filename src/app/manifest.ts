import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hoshiyar: scam-call guard",
    short_name: "Hoshiyar",
    description: "Say what the caller told you. Hoshiyar names the scam aloud in your language.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f8fb",
    theme_color: "#164b6e",
    lang: "hi",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
