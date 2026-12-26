import { ADMIN_HUB_PATH } from "@/lib/admin-hub";
import Link from "next/link";

export function MediosEmptyState() {
  return (
    <div className="rounded-2xl border border-warning/80 bg-warning-soft/90 p-8">
      <h2 className="text-xl font-semibold text-fg">
        No hay medios en la base de datos
      </h2>
      <p className="mt-2 text-fg-muted">
        La tabla <code className="rounded bg-surface-hover px-1.5 py-0.5 font-mono text-sm">medios</code> está vacía o la semilla no se ha ejecutado.
      </p>

      <ol className="mt-6 list-decimal space-y-4 pl-5 text-sm text-fg-secondary">
        <li>
          Abre el <strong>SQL Editor</strong> de tu proyecto en{" "}
          <a
            href="https://supabase.com/dashboard"
            className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
            target="_blank"
            rel="noopener noreferrer"
          >
            Supabase
          </a>
          .
        </li>
        <li>
          Si aún no lo hiciste, ejecuta el archivo{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
            supabase/migrations/20260414000000_init.sql
          </code>{" "}
          (crea tablas y RLS).
        </li>
        <li>
          Ejecuta después el semillado:{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
            supabase/seed_medios.sql
          </code>{" "}
          — ejecuta la semilla SQL de <strong>medios</strong> (RSS).
        </li>
        <li>
          Recarga esta página. Opcional: añade más desde{" "}
          <Link
            prefetch={false}
            href={ADMIN_HUB_PATH}
            className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
          >
            acceso interno → medios
          </Link>
          .
        </li>
      </ol>

      <p className="mt-6 text-xs text-fg-muted">
        Si el seed falla por duplicados, el script usa{" "}
        <code className="font-mono">ON CONFLICT (slug) DO UPDATE</code> y debería
        actualizar filas existentes.
      </p>
    </div>
  );
}
