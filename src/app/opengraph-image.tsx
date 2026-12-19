import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Démocratie Directe France : lire, amender et débattre les lois";
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "72px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #1d4ed8 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "24px",
            fontWeight: 600,
            color: "#93c5fd",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          directedemocratie.fr
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            Démocratie Directe
          </div>
          <div
            style={{
              fontSize: "32px",
              fontWeight: 400,
              color: "#cbd5e1",
              maxWidth: "900px",
              lineHeight: 1.35,
            }}
          >
            Lire, amender et débattre la Constitution, le Code civil, le Code pénal et le Code du travail.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            fontSize: "22px",
            color: "#e2e8f0",
          }}
        >
          <span>Open Data LEGI</span>
          <span style={{ color: "#60a5fa" }}>/</span>
          <span>Open Source</span>
          <span style={{ color: "#60a5fa" }}>/</span>
          <span>Simulation citoyenne</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
