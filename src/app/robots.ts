import type { MetadataRoute } from "next";
import { getAppBaseUrl } from "@/lib/app-base-url";

/**
 * Rastreadores de entrenamiento de IA y de herramientas SEO: recorren miles de fichas y no
 * traen lectores. Los que sí obedecen robots.txt paran aquí; al resto los corta la regla
 * `mitigate` de vercel.json (mantener las dos listas a la par). No se bloquean Google,
 * Bing, las vistas previas de redes ni los buscadores de IA que citan la fuente.
 */
const BLOCKED_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Bytespider",
  "meta-externalagent",
  "Amazonbot",
  "PetalBot",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "DataForSeoBot",
  "BLEXBot",
  // Solo existen como regla de robots.txt, no como user-agent.
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const base = getAppBaseUrl();
  return {
    rules: [
      { userAgent: BLOCKED_BOTS, disallow: "/" },
      {
        userAgent: "*",
        allow: "/",
        // `/?`: búsquedas, filtros y páginas de la portada. Son combinaciones infinitas, cada
        // una con su consulta; las historias ya están en el sitemap.
        disallow: ["/admin/", "/acceso-interno", "/api/", "/login", "/auth/", "/feed", "/baja", "/?"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
