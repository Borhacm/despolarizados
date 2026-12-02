import { ImageResponse } from "next/og";
import { dsDark } from "@/lib/ds-tokens";

export const alt = "Despolarizados: ve todos los lados de cada noticia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagen para compartir la portada: mismo fondo y colores del espectro que las fichas. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: dsDark.color.bg,
          color: dsDark.color.fg,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, color: dsDark.color.accent, letterSpacing: 2 }}>DESPOLARIZADOS</div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>
          Ve todos los lados de cada noticia
        </div>
        <div style={{ display: "flex", marginTop: 48, width: 720, height: 18, borderRadius: 9, overflow: "hidden" }}>
          <div style={{ flex: 1, background: dsDark.spectrum.left }} />
          <div style={{ flex: 1, background: dsDark.spectrum.center }} />
          <div style={{ flex: 1, background: dsDark.spectrum.right }} />
        </div>
        <div style={{ fontSize: 30, color: dsDark.color["fg-muted"], marginTop: 28 }}>
          La misma historia en medios de izquierda, centro y derecha
        </div>
      </div>
    ),
    size,
  );
}
