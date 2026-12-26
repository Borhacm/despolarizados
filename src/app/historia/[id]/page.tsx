import { BiasMeter } from "@/components/BiasMeter";
import { CoverageMixBar } from "@/components/CoverageMixBar";
import { StoryCardShareButton } from "@/components/StoryCardShareButton";
import { SesgoPill } from "@/components/SesgoPill";
import { getAppBaseUrl } from "@/lib/app-base-url";
import { coverageMixFromSesgos } from "@/lib/coverage-mix";
import { fetchHistoriaShareFields } from "@/lib/historia-share";
import {
  historiaDocumentTitleShort,
  historiaOgOpenGraphDescription,
  historiaOgOpenGraphTitle,
} from "@/lib/share/historia-og-metadata-text";
import { formatDateTimeEs } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";
import { sesgoLabelShort, sesgoToPosition } from "@/lib/sesgo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { snippet } from "@/lib/snippet";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const base = getAppBaseUrl();
  const canonical = `${base}/historia/${id}`;
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      title: "Historia",
      metadataBase: new URL(base),
      alternates: { canonical },
    };
  }
  const fields = await fetchHistoriaShareFields(supabase, id);
  if (!fields) {
    return {
      title: "Historia",
      metadataBase: new URL(base),
      alternates: { canonical },
    };
  }
  const t = historiaOgOpenGraphTitle(fields.titulo_canonico);
  const short = historiaDocumentTitleShort(fields.titulo_canonico);
  const desc = historiaOgOpenGraphDescription(fields);

  /** Absolutas: LinkedIn/Facebook/WhatsApp resuelven mejor og:image y og:url. */
  const ogImageUrl = `${base}/historia/${id}/opengraph-image`;

  /** Vista previa “rica” (imagen grande + titular + texto): WhatsApp usa estos OG tags como Facebook. */
  const publishedTime = fields.ultima_pub
    ? new Date(fields.ultima_pub).toISOString()
    : undefined;

  return {
    title: short,
    description: desc,
    metadataBase: new URL(base),
    alternates: { canonical },
    // Una historia de un solo medio no aporta comparación: no la indexamos.
    robots: fields.medio_count < 2 ? { index: false, follow: true } : undefined,
    openGraph: {
      title: t,
      description: desc,
      url: canonical,
      siteName: "Despolarizados",
      locale: "es_ES",
      type: "article",
      publishedTime,
      modifiedTime: publishedTime,
      section: "Comparativa de medios",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: t,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t,
      description: desc,
      images: [ogImageUrl],
    },
  };
}

export default async function HistoriaPage(props: PageProps) {
  const { id } = await props.params;
  if (!UUID_RE.test(id)) notFound();
  const supabase = createPublicClient();
  if (!supabase) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-fg-muted">
        Configura las variables de Supabase en <code>.env.local</code>.
      </div>
    );
  }

  const { data: historia, error: hErr } = await supabase
    .from("historias")
    .select("titulo_canonico, resumen_canonico, medio_count, article_count")
    .eq("id", id)
    .maybeSingle();

  // Un fallo de la base de datos no es un 404: la CDN guardaría ese 404 durante horas y los
  // buscadores darían la historia por borrada. Con un 500 no se cachea nada.
  if (hErr) throw new Error(`Error al cargar la historia: ${hErr.message}`);
  if (!historia) notFound();

  const { data: articulos, error: aErr } = await supabase
    .from("articulos")
    .select("id, medio_id, titulo, url, fecha_pub, imagen_url")
    .eq("historia_id", id)
    .order("fecha_pub", { ascending: true, nullsFirst: false });

  if (aErr) throw new Error(`Error al cargar los artículos: ${aErr.message}`);

  const arts = articulos ?? [];
  const medioIds = [...new Set(arts.map((a) => a.medio_id))];

  const { data: mediosCover } =
    medioIds.length > 0
      ? await supabase
          .from("medios")
          .select("id, nombre, slug, sesgo")
          .in("id", medioIds)
      : { data: [] };

  const medioMap = new Map((mediosCover ?? []).map((m) => [m.id, m]));

  const artsBySpectrum = arts.toSorted((a, b) => {
    const pa = sesgoToPosition(medioMap.get(a.medio_id)?.sesgo ?? "");
    const pb = sesgoToPosition(medioMap.get(b.medio_id)?.sesgo ?? "");
    return pa - pb;
  });

  const { data: allMedios } = await supabase
    .from("medios")
    .select("id, nombre, slug, sesgo")
    .eq("active", true)
    .order("nombre");

  const covered = new Set(medioIds);
  const ausencias = (allMedios ?? []).filter((m) => !covered.has(m.id));

  const positions = (mediosCover ?? []).map((m) => sesgoToPosition(m.sesgo));
  const avgPos =
    positions.length > 0
      ? positions.reduce((a, b) => a + b, 0) / positions.length
      : 50;

  const sesgosPorMedio: string[] = [];
  for (const mid of covered) {
    const m = medioMap.get(mid);
    if (m?.sesgo) sesgosPorMedio.push(m.sesgo);
  }
  const coverageMix = coverageMixFromSesgos(sesgosPorMedio);

  const dated = arts
    .filter((a) => a.imagen_url)
    .sort((a, b) => {
      const ta = a.fecha_pub ? new Date(a.fecha_pub as string).getTime() : 0;
      const tb = b.fecha_pub ? new Date(b.fecha_pub as string).getTime() : 0;
      return tb - ta;
    });
  const heroImage = dated[0]?.imagen_url as string | undefined;

  const shareUrl = `${getAppBaseUrl()}/historia/${id}`;

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-6xl flex-1 overflow-x-clip px-4 py-10 sm:px-6">
      <div className="mb-10 space-y-5">
        <div className="mx-auto max-w-3xl space-y-5">
          <Link
            prefetch={false}
            href="/"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-text decoration-accent/40 underline-offset-2 hover:underline sm:min-h-0"
          >
            ← Inicio
          </Link>
          <p className="text-xs font-semibold text-fg-muted">
            Comparativa · {historia.medio_count} medios · {historia.article_count}{" "}
            artículos
          </p>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-fg sm:text-4xl">
            {historia.titulo_canonico}
          </h1>
          {historia.resumen_canonico ? (
            <p className="text-pretty text-base leading-relaxed text-fg-muted sm:text-lg">
              {snippet(historia.resumen_canonico, 300)}
            </p>
          ) : null}
          <div className="pt-0.5">
            <StoryCardShareButton
              historiaId={id}
              title={historia.titulo_canonico}
              shareUrl={shareUrl}
              alignEnd={false}
            />
          </div>
          {heroImage ? (
            <div className="relative mt-2 max-h-[420px] overflow-hidden rounded-2xl border border-border/80 bg-surface-hover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt=""
                className="max-h-[420px] w-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : null}
          <div className="space-y-6 border-t border-border/80 pt-6">
            {coverageMix ? (
              <div>
                <p className="mb-2 text-xs font-semibold text-fg-muted">
                  Cobertura por orientación (medios únicos)
                </p>
                <CoverageMixBar mix={coverageMix} />
              </div>
            ) : null}
            <BiasMeter
              position={avgPos}
              caption="Promedio orientativo del conjunto de medios (no es verificación independiente)."
            />
          </div>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold text-fg-muted">
          Medios ordenados en el espectro (izq. → der.)
        </h2>
        <p className="mb-3 text-xs text-fg-muted sm:hidden">
          Una tarjeta por medio; el orden sigue el espectro editorial.
        </p>
        <p className="mb-2 hidden text-xs text-fg-muted sm:block lg:hidden">
          Si no ves todas las columnas, desplaza la tabla horizontalmente.
        </p>

        <ul className="mb-0 space-y-3 sm:hidden">
          {artsBySpectrum.map((a) => {
            const m = medioMap.get(a.medio_id);
            return (
              <li
                key={a.id}
                className="rounded-2xl border border-border/90 bg-surface p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 gap-y-1">
                  <div className="min-w-0">
                    {m?.slug ? (
                      <Link
                        prefetch={false}
                        href={`/medios/${m.slug}`}
                        className="font-semibold text-fg hover:text-fg hover:underline"
                      >
                        {m?.nombre ?? "—"}
                      </Link>
                    ) : (
                      <span className="font-semibold text-fg">
                        {m?.nombre ?? "—"}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                    {m?.sesgo ? <SesgoPill sesgo={m.sesgo} /> : null}
                    <span className="text-xs text-fg-muted">
                      {m?.sesgo ?? "—"}
                    </span>
                  </div>
                </div>
                <a
                  href={a.url}
                  data-ev="outbound_click"
                  data-ev-outlet={m?.nombre}
                  data-ev-bias-side={m?.sesgo ? sesgoLabelShort(m.sesgo) : undefined}
                  data-ev-item-id={id}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block break-words text-sm font-medium text-accent-text underline-offset-2 hover:underline"
                >
                  {a.titulo}
                </a>
                <p className="mt-2 text-xs tabular-nums text-fg-muted">
                  {formatDateTimeEs(a.fecha_pub)}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="relative hidden overflow-hidden rounded-2xl border border-border/90 bg-surface shadow-sm sm:block">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-5 rounded-l-2xl bg-surface to-transparent lg:hidden"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-5 rounded-r-2xl bg-surface to-transparent lg:hidden"
            aria-hidden
          />
          <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-bg-subtle/90 text-xs font-semibold text-fg-muted">
                <tr>
                  <th className="px-4 py-3">Medio</th>
                  <th className="px-4 py-3">Espectro</th>
                  <th className="px-4 py-3">Titular</th>
                  <th className="px-4 py-3">Publicación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {artsBySpectrum.map((a) => {
                  const m = medioMap.get(a.medio_id);
                  return (
                    <tr key={a.id} className="bg-surface">
                      <td className="px-4 py-3">
                        {m?.slug ? (
                          <Link
                            prefetch={false}
                            href={`/medios/${m.slug}`}
                            className="font-semibold text-fg hover:text-fg hover:underline"
                          >
                            {m.nombre}
                          </Link>
                        ) : (
                          <span className="font-semibold text-fg">
                            {m?.nombre ?? "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                          {m?.sesgo ? <SesgoPill sesgo={m.sesgo} /> : null}
                          <span className="text-xs text-fg-muted">
                            {m?.sesgo ?? "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={a.url}
                          data-ev="outbound_click"
                          data-ev-outlet={m?.nombre}
                          data-ev-bias-side={m?.sesgo ? sesgoLabelShort(m.sesgo) : undefined}
                          data-ev-item-id={id}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-accent-text hover:underline"
                        >
                          {a.titulo}
                        </a>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                        {formatDateTimeEs(a.fecha_pub)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mb-12 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-xs font-semibold text-fg-muted">
            Cronología
          </h2>
          <ol className="relative space-y-6 border-l border-border/80 pl-6">
            {artsBySpectrum.map((a) => {
              const m = medioMap.get(a.medio_id);
              return (
                <li key={a.id} className="relative">
                  <div className="absolute -left-[25px] mt-1.5 h-3 w-3 rounded-full border-2 border-surface bg-accent shadow-sm" />
                  <p className="text-sm font-semibold text-fg">
                    {m?.nombre} · {formatDateTimeEs(a.fecha_pub)}
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">
                    {a.titulo}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-semibold text-fg-muted">
            Ausencia de cobertura
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-fg-muted">
            Medios del catálogo sin artículo enlazado a esta historia. Es una{" "}
            <strong className="text-fg">
              señal de cobertura
            </strong>
            , no una explicación de motivos editoriales.
          </p>
          {ausencias.length === 0 ? (
            <p className="text-sm text-fg-muted">
              Ningún medio activo queda fuera, o el catálogo es muy pequeño.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {ausencias.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-border/90 bg-bg-subtle/90 px-4 py-3"
                >
                  <Link
                    prefetch={false}
                    href={`/medios/${m.slug}`}
                    className="font-semibold text-fg hover:text-fg hover:underline"
                  >
                    {m.nombre}
                  </Link>
                  {m.sesgo ? <SesgoPill sesgo={m.sesgo} /> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
