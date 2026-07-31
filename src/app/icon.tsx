import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#16223d",
        borderRadius: 7,
        fontSize: 18,
        fontWeight: 700,
        fontFamily: "sans-serif",
        letterSpacing: -1,
      }}
    >
      <span style={{ color: "#f7f8fa" }}>G</span>
      <span style={{ color: "#4ade80" }}>R</span>
    </div>,
    { ...size },
  );
}
