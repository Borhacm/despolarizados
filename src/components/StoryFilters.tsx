import Link from "next/link";
import { DisclosureChevron } from "@/components/DisclosureChevron";

type MedioOpt = { slug: string; nombre: string };

/**
 * Filtros del listado: formulario GET (funciona sin JS) con los campos de @bocalma/ds
 * (`ds-label`, `ds-input`, `ds-select`, `ds-button`). El envío lo mide DsMetrics como
 * `filter_use` + `search` a partir de `data-filter-form`.
 */
export function StoryFilters({
  q,
  medio,
  ventana,
  orientacion,
  medios,
  action = "/",
  showMedio = true,
  clearHref,
  title,
  subtitle,
  density = "default",
  embedded = false,
  collapsible = false,
  defaultOpen = false,
}: {
  q: string;
  medio: string;
  ventana: string;
  /** "" | izquierda | centro | derecha */
  orientacion: string;
  medios: MedioOpt[];
  /** Acción del formulario GET (home o feed). */
  action?: string;
  showMedio?: boolean;
  /** Enlace «Limpiar»; por defecto coincide con `action`. */
  clearHref?: string;
  /** Título sobre el bloque (p. ej. «Historias del momento»). */
  title?: string;
  /** Línea breve bajo el título. */
  subtitle?: string;
  /** `compact`: menos espacio en móvil. */
  density?: "default" | "compact";
  /** Sin tarjeta propia: para incrustar en un bloque ya contenedor. */
  embedded?: boolean;
  /** `<details>` con el título como fila; el formulario va debajo. */
  collapsible?: boolean;
  /** Estado inicial del `details` (p. ej. abrir si ya hay filtros en la URL). */
  defaultOpen?: boolean;
}) {
  const clear = clearHref ?? action;
  const idBase =
    action === "/" || action === ""
      ? "home"
      : action.replace(/^\//, "").replace(/\//g, "-") || "home";
  const compact = density === "compact";

  const formClass = compact
    ? "flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-3"
    : "flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-4";
  const field = "ds-field min-w-0 w-full";
  const size = compact ? "sm" : "md";

  const titleBlock =
    title != null && title !== "" ? (
      <div className="min-w-0 flex-1">
        <h2 id={`filters-title-${idBase}`} className="font-display text-lg font-semibold text-fg">
          {title}
        </h2>
        {subtitle ? (
          <p
            className={`mt-1 max-w-3xl text-sm leading-relaxed text-fg-muted ${collapsible || compact ? "hidden sm:block" : ""}`}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
    ) : null;

  const headerBar = `border-b border-border ${compact ? "px-3 py-2.5 sm:px-6 sm:py-3" : "px-4 py-3.5 sm:px-6"}`;

  const formEl = (
    <form method="get" action={action} className={formClass} data-filter-form="">
      <div className={`${field} lg:flex-[2_1_16rem]`}>
        <label htmlFor={`q-${idBase}`} className="ds-label">
          Buscar
        </label>
        <input
          id={`q-${idBase}`}
          name="q"
          type="search"
          autoComplete="off"
          placeholder="Palabras en titular o resumen…"
          defaultValue={q}
          className="ds-input w-full"
        />
      </div>

      <div className={`${field} shrink-0 lg:w-[10.25rem]`}>
        <label htmlFor={`orientacion-${idBase}`} className="ds-label">
          Cobertura
        </label>
        <select
          id={`orientacion-${idBase}`}
          name="orientacion"
          defaultValue={orientacion}
          className="ds-select w-full"
        >
          <option value="">Todas</option>
          <option value="izquierda">Izquierda</option>
          <option value="centro">Centro</option>
          <option value="derecha">Derecha</option>
        </select>
      </div>

      {showMedio ? (
        <div className={`${field} shrink-0 lg:w-[11rem]`}>
          <label htmlFor={`medio-${idBase}`} className="ds-label">
            Medio
          </label>
          <select
            id={`medio-${idBase}`}
            name="medio"
            defaultValue={medio}
            className="ds-select w-full"
          >
            <option value="">Todos</option>
            {medios.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className={`${field} shrink-0 lg:w-[13.5rem]`}>
        <label htmlFor={`ventana-${idBase}`} className="ds-label">
          Fecha
        </label>
        <select
          id={`ventana-${idBase}`}
          name="ventana"
          defaultValue={ventana}
          className="ds-select w-full"
        >
          <option value="all">Cualquier momento</option>
          <option value="24h">Últimas 24 h</option>
          <option value="7d">Últimos 7 días</option>
          <option value="30d">Últimos 30 días</option>
        </select>
      </div>

      <div className="flex w-full shrink-0 flex-row items-center gap-2 lg:ml-auto lg:w-auto lg:justify-end">
        <button type="submit" className="ds-button flex-1 lg:flex-initial" data-variant="primary" data-size={size}>
          Aplicar filtros
        </button>
        <Link prefetch={false} href={clear} className="ds-button flex-1 lg:flex-initial" data-variant="secondary" data-size={size}>
          Limpiar
        </Link>
      </div>
    </form>
  );

  const cardShell = "overflow-hidden rounded-card border border-border bg-surface";

  if (embedded) {
    return (
      <>
        {title ? <div className={headerBar}>{titleBlock}</div> : null}
        {formEl}
      </>
    );
  }

  if (collapsible && title) {
    return (
      <details
        className={`group ${cardShell}`}
        aria-labelledby={`filters-title-${idBase}`}
        {...(defaultOpen ? { open: true } : {})}
      >
        <summary
          className={`flex cursor-pointer list-none items-center justify-between gap-3 ${headerBar} [&::-webkit-details-marker]:hidden`}
        >
          {titleBlock}
          <DisclosureChevron className="h-5 w-5 shrink-0 text-fg-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        {formEl}
      </details>
    );
  }

  return (
    <section className={cardShell} aria-labelledby={title ? `filters-title-${idBase}` : undefined}>
      {title ? <div className={headerBar}>{titleBlock}</div> : null}
      {formEl}
    </section>
  );
}
