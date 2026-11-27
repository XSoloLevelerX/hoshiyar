import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hoshiyar: the scam-call guard that speaks your language",
  description:
    "Hold one button and say what the caller told you. Hoshiyar names the scam aloud in Hindi, Marathi, Tamil, Bengali or English, alerts your family on WhatsApp and points you to 1930.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#164b6e",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
