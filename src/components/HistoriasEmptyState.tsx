import { ADMIN_HUB_PATH } from "@/lib/admin-hub";
import Link from "next/link";

export function HistoriasEmptyState({
  variant,
}: {
  /** Sin datos en la BD (0 historias) vs. filtros que no devuelven nada. */
  variant: "no-catalog" | "no-match";
}) {
  if (variant === "no-match") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-fg-muted">
          No hay historias que coincidan con estos filtros. Prueba{" "}
          <strong className="text-fg">
            Fecha → Cualquier momento
          </strong>
          , quitar la búsqueda o{" "}
          <Link prefetch={false} href="/" className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg">
            limpiar
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-warning/80 bg-warning-soft/90 p-8">
      <h2 className="text-xl font-semibold text-fg">
        Aún no hay historias en la base de datos
      </h2>
      <p className="mt-2 text-fg-muted">
        Las historias aparecen cuando la <strong>ingesta</strong> descarga RSS y
        agrupa titulares (por defecto <strong>sin OpenAI</strong>, modo léxico).
        Si acabas de crear el proyecto, hay que ejecutarla al menos una vez.
      </p>

      <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm text-fg-secondary">
        <li>
          Confirma que en Supabase existen las tablas y el seed de medios:{" "}
          <code className="rounded bg-surface px-1 font-mono">
            supabase/migrations/20260414000000_init.sql
          </code>{" "}
          y{" "}
          <code className="rounded bg-surface px-1 font-mono">
            seed_medios.sql
          </code>
          .
        </li>
        <li>
          En <code className="font-mono">.env.local</code> necesitas{" "}
          <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> y{" "}
          <code className="font-mono">CRON_SECRET</code> (o{" "}
          <code className="font-mono">ADMIN_SECRET</code>).{" "}
          <code className="font-mono">OPENAI_API_KEY</code> solo si usas{" "}
          <code className="font-mono">INGEST_CLUSTER_MODE=openai</code>.
        </li>
        <li>
          Ejecuta la ingesta desde el panel:{" "}
          <Link
            prefetch={false}
            href={ADMIN_HUB_PATH}
            className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
          >
            acceso interno → ingesta
          </Link>{" "}
          (misma clave que el cron), o bien con curl:
        </li>
      </ol>

      <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-bg-subtle p-4 text-left text-xs text-fg">
        curl -sS -H &quot;Authorization: Bearer TU_CRON_SECRET&quot; \
          &quot;http://localhost:3000/api/cron/ingest&quot;
      </pre>

      <p className="mt-4 text-xs text-fg-muted">
        La primera ejecución puede tardar un minuto o varios. Si falla, revisa la
        respuesta JSON o{" "}
        <Link prefetch={false} href="/medios" className="underline">
          que los medios tengan RSS
        </Link>
        .
      </p>
    </div>
  );
}
