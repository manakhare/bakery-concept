import { ImageResponse } from "next/og";
import { brand } from "@/brand/brand.config";

export const alt = `${brand.name}: molten cookies, cookie tubs & coffee`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const chips = [
  [120, 140, 34], [230, 110, 26], [180, 240, 30], [290, 210, 36], [120, 300, 24], [250, 320, 28], [330, 130, 20],
];

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F5ECDF", padding: 70, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ fontSize: 26, letterSpacing: 6, color: "#C98A4B", textTransform: "uppercase", fontWeight: 700 }}>{`${brand.contact.locality} · baked hourly`}</div>
          <div style={{ fontSize: 96, lineHeight: 1, color: "#24160E", marginTop: 24, fontWeight: 700 }}>{brand.name}</div>
          <div style={{ fontSize: 40, lineHeight: 1.2, color: "#6B4329", marginTop: 24 }}>Molten-centre cookies, gooey cookie tubs & slow coffee.</div>
        </div>
        <div style={{ position: "relative", width: 430, height: 430, display: "flex" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 430, height: 430, borderRadius: 999, background: "radial-gradient(circle at 40% 35%, #F0CF9C, #D9A86C 70%, #A9743F)" }} />
          <div style={{ position: "absolute", left: 330, top: -20, width: 140, height: 140, borderRadius: 999, background: "#F5ECDF" }} />
          {chips.map(([x, y, r], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: 999, background: "#3A2316" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
