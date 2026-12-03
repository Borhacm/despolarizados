import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Acceso interno",
  description: "Panel de administración (no indexado).",
  robots: { index: false, follow: false },
};

export default function AccesoInternoPage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-lg flex-1 overflow-x-clip px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold text-fg-muted">
          Uso interno
        </p>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-fg sm:text-2xl">
          Administración
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">
          Esta URL no aparece en la web pública. Guárdala o usa{" "}
          <kbd className="rounded border border-border-strong bg-surface-hover px-1.5 py-0.5 font-mono text-xs text-fg">
            Alt
          </kbd>{" "}
          +{" "}
          <kbd className="rounded border border-border-strong bg-surface-hover px-1.5 py-0.5 font-mono text-xs text-fg">
            Shift
          </kbd>{" "}
          +{" "}
          <kbd className="rounded border border-border-strong bg-surface-hover px-1.5 py-0.5 font-mono text-xs text-fg">
            A
          </kbd>{" "}
          en cualquier página (fuera de campos de texto).
        </p>
        <p className="mt-4 rounded-lg border border-dashed border-border-strong bg-bg-subtle/80 px-3 py-2.5 text-xs leading-relaxed text-fg-muted">
          Ingesta sin OpenAI: modo <code className="font-mono">lexical</code> por
          defecto. Las etiquetas de orientación en la UI son referenciales; en
          producción valida fuentes y cumplimiento legal.
        </p>
        <ul className="mt-6 space-y-3">
          <li>
            <Link
              href="/admin/ingesta"
              className="flex min-h-[48px] items-center rounded-xl border border-border/80 bg-accent-soft/80 px-4 py-3 text-sm font-semibold text-accent-text transition hover:border-border hover:bg-accent-soft"
            >
              Ingesta de noticias
            </Link>
          </li>
          <li>
            <Link
              href="/admin/medios"
              className="flex min-h-[48px] items-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-fg transition hover:border-border-strong hover:bg-bg-subtle"
            >
              Medios y alta de RSS
            </Link>
          </li>
          <li>
            <Link
              href="/admin/historias"
              className="flex min-h-[48px] items-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-fg transition hover:border-border-strong hover:bg-bg-subtle"
            >
              Fusionar historias duplicadas
            </Link>
          </li>
        </ul>
        <p className="mt-8 text-center text-xs text-fg-muted">
          <Link
            href="/"
            className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
          >
            Volver al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
