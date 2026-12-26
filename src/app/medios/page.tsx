import { MedioCard } from "@/components/MedioCard";
import { MediosEmptyState } from "@/components/MediosEmptyState";
import { createPublicClient } from "@/lib/supabase/public";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Medios",
  description: "Catálogo de medios y sesgo orientativo.",
};

export default async function MediosPage() {
  const supabase = createPublicClient();
  if (!supabase) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-fg-muted">
        Configura las variables de Supabase en <code>.env.local</code>.
      </div>
    );
  }

  const { data: medios, error } = await supabase
    .from("medios")
    .select("id, nombre, slug, rss_urls, sesgo, factualidad, ownership")
    .eq("active", true)
    .order("prioridad", { ascending: false })
    .order("nombre", { ascending: true });

  // Un 500 no se cachea en la CDN; una página de error con 200, sí.
  if (error) throw new Error(`Error al cargar medios: ${error.message}`);

  const list = medios ?? [];

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-6xl flex-1 overflow-x-clip px-4 py-10 sm:px-6">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-accent-text">
            Catálogo
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            Medios
          </h1>
          <p className="mt-2 max-w-2xl text-fg-muted">
            Cada tarjeta resume la orientación editorial (orientativa, ver{" "}
            <Link
              prefetch={false}
              href="/metodologia"
              className="font-medium text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
            >
              metodología
            </Link>
            ) y el grupo propietario. Pulsa en un medio para ver el detalle y
            seguirlo en{" "}
            <Link
              prefetch={false}
              href="/feed"
              className="font-semibold text-accent-text underline decoration-accent/40 underline-offset-2 hover:text-fg"
            >
              Para ti
            </Link>
            .
          </p>
        </div>
        {list.length > 0 ? (
          <div className="rounded-2xl border border-border bg-bg-subtle px-4 py-3 text-center">
            <p className="text-2xl font-bold tabular-nums text-fg">
              {list.length}
            </p>
            <p className="text-xs font-medium text-fg-muted">
              en catálogo
            </p>
          </div>
        ) : null}
      </div>

      {list.length === 0 ? (
        <MediosEmptyState />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <li key={m.id}>
              <MedioCard
                m={{
                  id: m.id,
                  nombre: m.nombre,
                  slug: m.slug,
                  rss_urls: m.rss_urls as string[] | null,
                  sesgo: m.sesgo,
                  factualidad: m.factualidad,
                  ownership: m.ownership,
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
