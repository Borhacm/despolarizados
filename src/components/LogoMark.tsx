const SIZE = {
  /** Barra global: logo más grande junto al título */
  nav: "h-11 w-11 sm:h-12 sm:w-12",
  /** Cabeceras de sección (p. ej. Ángulo muerto) */
  page: "h-14 w-14 sm:h-16 sm:w-16",
  /** Logo junto al título de página (3× `page` en lado). */
  pageHero: "h-[10.5rem] w-[10.5rem] sm:h-[12rem] sm:w-[12rem]",
  /**
   * 450 % del logo de header (`nav`): 4.5× lado. Marca de agua (p. ej. Ángulo muerto).
   */
  pageBackdrop:
    "h-[12.375rem] w-[12.375rem] sm:h-[13.5rem] sm:w-[13.5rem]",
  /**
   * 600 % del logo de header (`nav`): 6× lado. Marca de agua en Inicio (más grande que `pageBackdrop`).
   */
  pageBackdropHome:
    "h-[16.5rem] w-[16.5rem] sm:h-[18rem] sm:w-[18rem]",
} as const;

export type LogoMarkSize = keyof typeof SIZE;

type Props = {
  /** Tamaño predefinido; por defecto barra de navegación */
  size?: LogoMarkSize;
  className?: string;
};

/**
 * Marca Despolarizados, pintada con el color de acento del tema. El SVG se carga como
 * máscara desde `/logo.svg` y no se incrusta en el HTML: incrustado añadía 114 KB por
 * aparición a cada página, y ese peso agotó el Fast Origin Transfer de Vercel.
 */
export function LogoMark({ size = "nav", className }: Props) {
  return (
    <span
      className={`inline-block shrink-0 bg-accent-text [mask:url(/logo.svg)_center/contain_no-repeat] ${SIZE[size]} ${className ?? ""}`}
      aria-hidden
    />
  );
}
