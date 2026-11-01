import type { MetadataRoute } from "next";
import { getAppBaseUrl } from "@/lib/app-base-url";

export default function robots(): MetadataRoute.Robots {
  const base = getAppBaseUrl();
  return {
    rules: {
      userAgent: "*",
      // Las imágenes de metadatos llevan ?hash (p. ej. /opengraph-image?5d84…): se permiten
      // para que las redes sigan mostrando la vista previa. Gana la regla más larga.
      allow: ["/", "/*opengraph-image", "/*twitter-image", "/*story-image", "/favicon.ico", "/icon", "/apple-icon"],
      disallow: [
        "/admin/",
        "/acceso-interno",
        "/api/",
        "/login",
        "/auth/",
        "/feed",
        "/baja",
        // Variantes con parámetros (?page, ?orden, ?medio, ?q…): combinaciones casi infinitas
        // sin caché. La portada tiene canonical "/" y las historias se descubren por el sitemap.
        "/*?",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
