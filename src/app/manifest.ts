import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hoshiyar: scam-call guard",
    short_name: "Hoshiyar",
    description: "Say what the caller told you. Hoshiyar names the scam aloud in your language.",
    id: "/",
    start_url: "/",
    scope: "/",
    categories: ["security", "utilities"],
    display: "standalone",
    background_color: "#faf7f1",
    theme_color: "#faf7f1",
    lang: "hi",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
