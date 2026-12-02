import { IngestaForm } from "@/app/admin/ingesta/IngestaForm";
import { hasAdminSecretConfigured } from "@/lib/admin-secret";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ingesta",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminIngestaPage() {
  const hasSecret = hasAdminSecretConfigured();

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl flex-1 overflow-x-clip px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="text-sm font-medium text-accent-text hover:underline"
      >
        ← Inicio
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
        Ingesta de noticias
      </h1>
      <p className="mt-2 max-w-xl text-sm text-fg-muted">
        Descarga RSS de los medios activos, genera embeddings y agrupa en
        historias. Equivale a{" "}
        <code className="rounded bg-surface-hover px-1 font-mono">
          GET /api/cron/ingest
        </code>{" "}
        con el mismo Bearer.
      </p>

      {!hasSecret ? (
        <div className="mt-8 rounded-2xl border border-warning bg-warning-soft px-4 py-3 text-sm text-warning-text">
          Configura <code className="font-mono">CRON_SECRET</code> o{" "}
          <code className="font-mono">ADMIN_SECRET</code> en{" "}
          <code className="font-mono">.env.local</code>.
        </div>
      ) : (
        <div className="mt-10">
          <IngestaForm />
        </div>
      )}
    </main>
  );
}
