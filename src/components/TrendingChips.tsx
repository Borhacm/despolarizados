import Link from "next/link";
import { DisclosureChevron } from "@/components/DisclosureChevron";
import type { TrendTerm } from "@/lib/trending-keywords";

/** Chip de @bocalma/ds (ds-chip): borde de 1 px, sin sombra; el número va en cifras tabulares. */
const chipLinkClass = "ds-chip max-w-full min-w-0 text-left";

const cardClass = "mb-8 rounded-card border border-border bg-surface";

export function TrendingChips({
  terms,
  queryBase = "/",
  collapsible = false,
  defaultOpen = false,
}: {
  terms: TrendTerm[];
  /** Ruta base para búsqueda (`/` o `/feed`). */
  queryBase?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  if (terms.length === 0) return null;
  const base = queryBase.endsWith("/") ? queryBase.slice(0, -1) : queryBase;

  const chipList = (
    <ul className="flex flex-wrap gap-2">
      {terms.map((term, i) => (
        <li key={`${term.q}-${i}`} className="min-w-0 max-w-full">
          <Link
            prefetch={false}
            href={`${base}?q=${encodeURIComponent(term.q)}`}
            data-ev="trending_click"
            data-ev-search-term={term.q}
            data-ev-position={i + 1}
            className={chipLinkClass}
          >
            <span className="shrink-0 text-xs font-semibold tabular-nums text-fg-subtle" aria-hidden>
              {i + 1}
            </span>
            <span className="min-w-0 break-words text-left leading-snug">
              {term.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  const headingBlock = (
    <>
      <div className="min-w-0 flex-1">
        <h2
          id="trending-heading"
          className="font-display text-lg font-semibold text-fg"
        >
          Tendencias
        </h2>
        <p className="mt-1 hidden text-sm leading-relaxed text-fg-muted sm:block">
          Temas que concentran varios titulares ahora. Pulsa para buscar en la
          lista.
        </p>
      </div>
    </>
  );

  if (collapsible) {
    return (
      <details
        className={`group ${cardClass} overflow-hidden`}
        aria-labelledby="trending-heading"
        {...(defaultOpen ? { open: true } : {})}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {headingBlock}
          </div>
          <DisclosureChevron className="h-5 w-5 shrink-0 text-accent-text transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="border-t border-border/50 px-4 pb-4 pt-0 sm:px-6">
          {chipList}
        </div>
      </details>
    );
  }

  return (
    <section className={`${cardClass} px-4 py-5 sm:px-6`}>
      <div className="mb-4 flex flex-wrap items-center gap-3">{headingBlock}</div>
      {chipList}
    </section>
  );
}
