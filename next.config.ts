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
    // Listados que cambian con cada ingesta: como mucho 2 min desfasados.
    const cdn = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=60, stale-while-revalidate=60",
      },
    ];
    // Fichas de historia: hay decenas de miles y los rastreadores las recorren todas.
    // Cada fallo de caché ejecuta una función con varias consultas, y en el plan Hobby
    // ese consumo es lo que puede pausar el proyecto. Una hora de caché lo reduce mucho;
    // a cambio, la ficha de una historia muy activa puede ir hasta 1 h por detrás de su
    // tarjeta en la portada.
    const historia = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=3600, stale-while-revalidate=3600",
      },
    ];
    // Imágenes para compartir: generarlas cuesta ~3 s de CPU; casi nunca cambian.
    const images = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    ];
    return [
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
