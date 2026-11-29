import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getConfig } from "@/server/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getConfig().siteUrl),
  title: "Hoshiyar: the scam-call guard that speaks your language",
  description:
    "Hold one button and say what the caller told you. Hoshiyar names the scam aloud in Hindi, Marathi, Tamil, Bengali or English, alerts your family on WhatsApp and points you to 1930.",
  applicationName: "Hoshiyar",
  openGraph: {
    title: "Hoshiyar: the scam-call guard that speaks your language",
    description: "Say what the caller told you. Hoshiyar names the scam aloud, alerts family on WhatsApp and points you to 1930.",
    type: "website",
  },
  appleWebApp: { capable: true, title: "Hoshiyar", statusBarStyle: "default" },
  // Older iOS versions read only this tag to open the Home Screen app without Safari's toolbars.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e11" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
