// src/app/opengraph-image.tsx
import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SteelSpec.io — B2B Industrial Metal & Piping Configurator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 36, fontWeight: 700 }}>
          <span>SteelSpec</span>
          <span style={{ color: "#ea580c" }}>.io</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.15 }}>
            B2B Industrial Metal Configurator &amp; Instant RFQ Engine
          </div>
          <div style={{ fontSize: 26, color: "#94a3b8" }}>
            Real-Time Weight Formulas • Bulk Pricing Tiers • Client-Side PDF Quotations
          </div>
        </div>

        <div style={{ fontSize: 20, color: "#fb923c" }}>
          Next.js • TypeScript • Zustand • Zod • Supabase
        </div>
      </div>
    ),
    { ...size }
  );
}