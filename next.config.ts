import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  /** Los navegadores piden /favicon.ico por defecto; lo dirigimos al icono generado. */
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon" }];
  },
  /**
   * El alias despolarizados.vercel.app servía la web entera y competía en Google con el
   * dominio propio. `/api/` queda fuera para no romper crons ni webhooks.
   */
  /**
   * Caché en la CDN de Vercel para páginas públicas (Next reescribe Cache-Control en
   * páginas dinámicas, pero no esta cabecera). Ninguna de estas rutas lee la sesión.
   */
  async headers() {
    // Listados que cambian con cada ingesta, que corre unas pocas veces al día.
    const cdn = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=600, stale-while-revalidate=3600",
      },
    ];
    // Fichas de historia: hay miles y los rastreadores las recorren todas. Cada fallo de
    // caché ejecuta una función con varias consultas, y en el plan Hobby ese consumo pausa
    // la cuenta entera (pasó el 26-12-2026). A cambio, una ficha puede ir horas por detrás
    // de su tarjeta en la portada.
    const historia = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=21600, stale-while-revalidate=86400",
      },
    ];
    // Imágenes para compartir: generarlas cuesta ~3 s de CPU; casi nunca cambian.
    const images = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=604800, stale-while-revalidate=2592000",
      },
    ];
    return [
      {
        source: "/logo.svg",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      },
      ...["/", "/angulo-muerto", "/medios"].map((source) => ({
        source,
        headers: cdn,
      })),
      { source: "/historia/:id", headers: historia },
      ...[
        "/opengraph-image",
        "/historia/:id/opengraph-image",
        "/historia/:id/twitter-image",
        "/historia/:id/story-image",
      ].map((source) => ({ source, headers: images })),
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "despolarizados.vercel.app" }],
        destination: "https://despolarizados.bocal.online/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
