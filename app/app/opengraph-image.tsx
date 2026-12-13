import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name}: find businesses without websites`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const bytes = await readFile(join(process.cwd(), "public", "brand", "hero-sling-shop.png"));
  const src = `data:image/png;base64,${bytes.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#f7f7f7",
          padding: "64px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 680 }}>
          <div style={{ display: "flex", fontSize: 32, color: "#111111", fontWeight: 700 }}>{brand.name}</div>
          <div style={{ display: "flex", fontSize: 56, lineHeight: 1.1, color: "#161616", fontWeight: 700 }}>
            {brand.tagline}
          </div>
        </div>
        <img src={src} width={420} height={288} alt="" />
      </div>
    ),
    size,
  );
}
