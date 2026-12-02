import type { CatalogStats } from "@/lib/db-stats";

export function StatsStrip({ stats }: { stats: CatalogStats }) {
  return (
    <div className="flex flex-wrap gap-3">
      <div className="rounded-xl border border-border bg-surface px-4 py-3 text-center shadow-sm">
        <p className="text-2xl font-bold tabular-nums text-fg">
          {stats.medios}
        </p>
        <p className="text-xs font-medium text-fg-muted">
          Medios
        </p>
      </div>
      <div className="rounded-xl border border-border/90 bg-surface px-4 py-3 text-center shadow-sm ring-1 ring-focus/70">
        <p className="text-2xl font-bold tabular-nums text-fg">
          {stats.historiasHoy}
        </p>
        <p className="text-xs font-medium text-fg-muted">
          Comparadas hoy
        </p>
      </div>
      <div className="rounded-xl border border-border bg-surface px-4 py-3 text-center shadow-sm">
        <p className="text-2xl font-bold tabular-nums text-fg">
          {stats.articulosHoy}
        </p>
        <p className="text-xs font-medium text-fg-muted">
          Artículos hoy
        </p>
      </div>
    </div>
  );
}
