import { SpectrumBar } from "@bocalma/ds";
import type { CoverageMix } from "@/lib/coverage-mix";

/**
 * Reparto de la cobertura por orientación con el SpectrumBar de @bocalma/ds: mismos tokens de
 * espectro que las imágenes OG y el boletín, y los porcentajes también como texto (leyenda y
 * figcaption para lectores de pantalla).
 */
export function CoverageMixBar({
  mix,
  className = "",
  size = "default",
}: {
  mix: CoverageMix;
  className?: string;
  /** `compact`: listados; `featured`: portada. */
  size?: "default" | "compact" | "featured";
}) {
  const { izq, centro, der } = mix;
  const n = izq + centro + der;
  return (
    <SpectrumBar
      left={izq}
      center={centro}
      right={der}
      labels={{ left: "Izquierda", center: "Centro", right: "Derecha" }}
      caption={`Cobertura (${n} ${n === 1 ? "noticia" : "noticias"})`}
      size={size === "featured" ? "md" : "sm"}
      className={`w-full min-w-0 ${className}`}
    />
  );
}
