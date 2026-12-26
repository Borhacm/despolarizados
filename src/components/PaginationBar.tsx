import Link from "next/link";

export function PaginationBar({
  page,
  hasMore,
  query,
  pathname = "/",
}: {
  page: number;
  hasMore: boolean;
  query: Record<string, string>;
  pathname?: string;
}) {
  function href(p: number): string {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v.length) u.set(k, v);
    }
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    if (!s.length) return pathname;
    return `${pathname}?${s}`;
  }

  return (
    <nav
      className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-border/90 bg-[var(--surface)] px-4 py-4 shadow-sm"
      aria-label="Paginación"
    >
      {page > 1 ? (
        <Link
          prefetch={false}
          href={href(page - 1)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-medium text-fg transition hover:border-border hover:bg-accent-soft/80"
        >
          ← Anterior
        </Link>
      ) : (
        <span
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border/60 px-4 py-2 text-sm text-fg-subtle"
          aria-disabled
        >
          ← Anterior
        </span>
      )}
      <span className="min-w-[7rem] text-center text-sm font-medium tabular-nums text-fg-secondary">
        Página {page}
      </span>
      {hasMore ? (
        <Link
          prefetch={false}
          href={href(page + 1)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-medium text-fg transition hover:border-border hover:bg-accent-soft/80"
        >
          Siguiente →
        </Link>
      ) : (
        <span
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border/60 px-4 py-2 text-sm text-fg-subtle"
          aria-disabled
        >
          Siguiente →
        </span>
      )}
    </nav>
  );
}
