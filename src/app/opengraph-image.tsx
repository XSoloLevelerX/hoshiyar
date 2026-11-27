import { ImageResponse } from "next/og";

export const alt = "Hoshiyar: the scam-call guard that speaks your language";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link preview for WhatsApp and social shares. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#164b6e", color: "#fff" }}>
        <div style={{ fontSize: 96, fontWeight: 800 }}>Hoshiyar</div>
        <div style={{ fontSize: 48, marginTop: 16 }}>The scam-call guard that speaks your language</div>
        <div style={{ display: "flex", gap: 24, marginTop: 56, fontSize: 36 }}>
          <div style={{ background: "#b91c1c", padding: "12px 28px", borderRadius: 16 }}>DANGER</div>
          <div style={{ background: "#fcd34d", color: "#1c1917", padding: "12px 28px", borderRadius: 16 }}>BE CAREFUL</div>
          <div style={{ background: "#15803d", padding: "12px 28px", borderRadius: 16 }}>LOOKS OK</div>
          <div style={{ border: "4px solid #fff", padding: "8px 28px", borderRadius: 16 }}>Call 1930</div>
        </div>
      </div>
    ),
    size,
  );
}
