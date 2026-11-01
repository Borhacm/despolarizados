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
   * Caché en la CDN de Vercel para la portada (Next reescribe Cache-Control en páginas
   * dinámicas, pero no esta cabecera). Es dinámica por los filtros (?page, ?orden…):
   * cada combinación se guarda 5 minutos y se sirve antigua mientras se regenera.
   * Historias, Ángulo muerto y Medios son ISR y no necesitan esta cabecera.
   */
  async headers() {
    const cdn = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=300, stale-while-revalidate=3600",
      },
    ];
    // Imágenes para compartir: generarlas cuesta ~3 s y pesan más que la página; casi no
    // cambian, así que un día de caché y una semana sirviendo la antigua mientras se regenera.
    const images = [
      {
        key: "Vercel-CDN-Cache-Control",
        value: "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    ];
    return [
      ...["/"].map((source) => ({
        source,
        headers: cdn,
      })),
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
