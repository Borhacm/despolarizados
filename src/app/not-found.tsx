import Link from "next/link";
import { TrackPageNotFound } from "@bocalma/ds/analytics";

export const metadata = { title: "Página no encontrada", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl flex-1 px-4 py-24">
      <TrackPageNotFound />
      <p className="text-sm text-fg-muted">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fg">Esta página no existe</h1>
      <p className="mt-4 text-lg text-fg-muted">
        Puede que la historia se haya fusionado con otra o que el enlace esté mal copiado.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link prefetch={false} href="/" className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover">
          Ver las historias de hoy
        </Link>
        <Link prefetch={false} href="/medios" className="rounded-xl border border-border-strong px-4 py-2.5 text-sm font-semibold text-fg hover:bg-surface-hover">
          Ver los medios
        </Link>
      </div>
    </main>
  );
}
