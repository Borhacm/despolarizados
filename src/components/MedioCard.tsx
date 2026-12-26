import { BiasMeter } from "@/components/BiasMeter";
import { getMedioInitials } from "@/lib/medio-display";
import { sesgoEsCentro, sesgoToPosition } from "@/lib/sesgo";
import Link from "next/link";

type Medio = {
  id: string;
  nombre: string;
  slug: string;
  rss_urls: string[] | null;
  sesgo: string;
  factualidad: string;
  ownership: string | null;
};

export function MedioCard({ m }: { m: Medio }) {
  const initials = getMedioInitials(m.nombre);
  const pos = sesgoToPosition(m.sesgo);
  const esCentro = sesgoEsCentro(m.sesgo);
  const hue = esCentro
    ? "bg-border-strong/95"
    : pos < 40
      ? "bg-spectrum-left/90 to-spectrum-left"
      : pos > 60
        ? "bg-spectrum-right/90 to-spectrum-right"
        : "bg-spectrum-center/90 to-spectrum-center";

  const cardHover = esCentro
    ? "hover:border-border-strong/90 hover:shadow-md"
    : "hover:border-border/90 hover:shadow-md";

  const titleGroupHover = esCentro
    ? "group-hover:text-fg"
    : "group-hover:text-accent-text";

  return (
    <Link
      prefetch={false}
      href={`/medios/${m.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border/90 bg-surface shadow-sm no-underline outline-none transition focus-visible:ring-2 focus-visible:ring-focus/70 focus-visible:ring-offset-2 ${cardHover}`}
    >
      <div
        className={`h-1.5 w-full ${hue}`}
        aria-hidden
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4 flex gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-hover text-lg font-bold tracking-tight text-fg-secondary shadow-inner"
            aria-hidden
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2
              className={`text-lg font-semibold leading-snug text-fg transition ${titleGroupHover}`}
            >
              {m.nombre}
            </h2>
            <p className="mt-1 line-clamp-2 text-sm text-fg-muted">
              {m.ownership ?? "Propiedad no indicada"}
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-lg bg-surface-hover px-2.5 py-1 text-xs font-medium text-fg">
            Sesgo: {m.sesgo}
          </span>
          {m.ownership ? (
            <span className="inline-flex items-center rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-fg-secondary">
              Grupo: {m.ownership}
            </span>
          ) : null}
        </div>

        <div className="mt-auto mb-4">
          <BiasMeter position={pos} sesgo={m.sesgo} />
        </div>
      </div>
    </Link>
  );
}
