import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1e1b4b",
        }}
      >
        <svg viewBox="0 0 64 64" width="144" height="144">
          <polygon points="32,12 50,23 14,23" fill="#ffffff" />
          <rect x="16" y="25" width="32" height="3" rx="1" fill="#cbd5e1" />
          <rect x="18" y="30" width="5" height="16" rx="1" fill="#ffffff" />
          <rect x="29.5" y="30" width="5" height="16" rx="1" fill="#ffffff" />
          <rect x="41" y="30" width="5" height="16" rx="1" fill="#ffffff" />
          <rect x="14" y="48" width="12" height="4" fill="#2563eb" />
          <rect x="26" y="48" width="12" height="4" fill="#ffffff" />
          <rect x="38" y="48" width="12" height="4" fill="#dc2626" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
