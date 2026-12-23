import { ImageResponse } from "next/og";
import { brand } from "@/config/property";

/** The Mahoe app icon: taupe square, white "M", teal accent (maskable-safe). */
export function renderAppIcon(size: number, { rounded = false }: { rounded?: boolean } = {}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: brand.header,
          borderRadius: rounded ? size * 0.22 : 0,
        }}
      >
        <div style={{ color: "white", fontSize: size * 0.46, fontWeight: 700, lineHeight: 1, letterSpacing: -size * 0.01 }}>M</div>
        <div style={{ width: size * 0.16, height: Math.max(2, size * 0.025), background: brand.accent, marginTop: size * 0.05 }} />
      </div>
    ),
    { width: size, height: size },
  );
}
