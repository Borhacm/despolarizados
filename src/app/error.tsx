"use client";

export default function ErrorPage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl flex-1 px-4 py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-fg">No hemos podido cargar esta página</h1>
      <p className="mt-4 text-lg text-fg-muted">Es un problema nuestro. Prueba de nuevo dentro de unos minutos.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
      >
        Reintentar
      </button>
    </main>
  );
}
