import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 18,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1e4d3f",
          color: "#f5f1e8",
          fontWeight: 700,
          borderRadius: 8,
        }}
      >
        C
      </div>
    ),
    { ...size },
  );
}