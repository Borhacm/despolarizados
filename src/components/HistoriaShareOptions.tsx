"use client";

import { HistoriaShareOgPreview } from "@/components/share/HistoriaShareOgPreview";
import {
  IconFacebook,
  IconImage,
  IconInstagram,
  IconLinkedIn,
  IconLink,
  IconReddit,
  IconShareSystem,
  IconWhatsApp,
  IconX,
} from "@/components/share/share-brand-icons";
import { copyTextToClipboard } from "@/lib/copy-to-clipboard";
import { historiaInstagramCaption } from "@/lib/share/historia-share-copy";
import { isMobileShareContext } from "@/lib/share/mobile-instagram-share";
import { sharePngBlobWithWebShareOrDownload } from "@/lib/share/web-share-png-blob";
import { track } from "@/lib/analytics";
import { ShareMenu } from "@bocalma/ds";
import { useCallback, useEffect, useMemo, useState } from "react";

export type HistoriaShareOptionsProps = {
  historiaId: string;
  title: string;
  url: string;
  variant?: "bar" | "modal";
};

/**
 * Rutas relativas: la imagen se pide siempre al mismo origen que la página. Con la URL
 * canónica fallaba en previews de Vercel y en local (otro host u otro puerto).
 */
function assetPngPaths(historiaId: string) {
  return {
    og: `/historia/${historiaId}/opengraph-image`,
    story: `/historia/${historiaId}/story-image`,
  };
}

export function HistoriaShareOptions({
  historiaId,
  title,
  url,
  variant = "bar",
}: HistoriaShareOptionsProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showIgManual, setShowIgManual] = useState(false);
  const [ogBusy, setOgBusy] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [igBusy, setIgBusy] = useState(false);
  const [igHint, setIgHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mobileUi, setMobileUi] = useState(false);

  useEffect(() => {
    setMobileUi(isMobileShareContext());
  }, []);

  const igCaption = historiaInstagramCaption(title, url);
  const fetchPaths = useMemo(() => assetPngPaths(historiaId), [historiaId]);

  const flash = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const copyUrlToClipboardAsync = useCallback(async (): Promise<boolean> => {
    if (copyTextToClipboard(url)) return true;
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  }, [url]);

  const onCopyUrl = useCallback(() => {
    track("share", { method: "copy", item_id: historiaId, content_type: "historia" });
    setShowIgManual(false);
    setError(null);
    void copyUrlToClipboardAsync().then((ok) => {
      if (ok) flash("Enlace copiado.");
      else window.prompt("Copia el enlace:", url);
    });
  }, [copyUrlToClipboardAsync, flash, historiaId, url]);

  const fetchPng = useCallback(async (path: string) => {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error("fetch failed");
    return res.blob();
  }, []);

  const onShareOgPng = useCallback(async () => {
    track("share", { method: "image_horizontal", item_id: historiaId, content_type: "historia" });
    setOgBusy(true);
    setError(null);
    try {
      const blob = await fetchPng(fetchPaths.og);
      const name = `despolarizados-og-${historiaId.slice(0, 8)}.png`;
      const result = await sharePngBlobWithWebShareOrDownload({
        blob,
        fileName: name,
        title,
        caption: title,
        url,
        copyUrlToClipboard: copyUrlToClipboardAsync,
      });
      if (result === "shared") flash("Listo.");
      else if (result === "downloaded") flash("PNG descargado.");
    } catch {
      setError("No se pudo descargar la imagen horizontal (revisa la red).");
    } finally {
      setOgBusy(false);
    }
  }, [
    copyUrlToClipboardAsync,
    fetchPng,
    flash,
    fetchPaths.og,
    historiaId,
    title,
    url,
  ]);

  const onStoryImage = useCallback(async () => {
    track("share", { method: "image_vertical", item_id: historiaId, content_type: "historia" });
    setStoryBusy(true);
    setError(null);
    try {
      const blob = await fetchPng(fetchPaths.story);
      const name = `despolarizados-stories-${historiaId.slice(0, 8)}.png`;
      const caption = historiaInstagramCaption(title, url);
      const result = await sharePngBlobWithWebShareOrDownload({
        blob,
        fileName: name,
        title,
        caption,
        url,
        copyUrlToClipboard: copyUrlToClipboardAsync,
      });
      if (result === "shared") {
        flash(
          mobileUi
            ? "Elige Instagram en el menú si aparece."
            : "Listo.",
        );
      } else if (result === "downloaded") {
        flash("PNG descargado.");
      }
    } catch {
      setError("No se pudo descargar la imagen vertical (revisa la red).");
    } finally {
      setStoryBusy(false);
    }
  }, [
    copyUrlToClipboardAsync,
    fetchPng,
    flash,
    fetchPaths.story,
    historiaId,
    mobileUi,
    title,
    url,
  ]);

  /**
   * Instagram no admite compartir enlaces desde la web. En móvil abrimos el menú nativo
   * con la imagen vertical (desde ahí se elige Instagram, Stories o publicación); en
   * escritorio descargamos la imagen. En ambos casos el texto queda copiado para el pie.
   */
  const onInstagram = useCallback(async () => {
    track("share", { method: "instagram", item_id: historiaId, content_type: "historia" });
    setIgBusy(true);
    setError(null);
    setIgHint(null);
    const copied =
      copyTextToClipboard(igCaption) ||
      (await navigator.clipboard?.writeText(igCaption).then(
        () => true,
        () => false,
      )) ||
      false;
    if (!copied) setShowIgManual(true);
    try {
      const blob = await fetchPng(fetchPaths.story);
      const file = new File([blob], `despolarizados-${historiaId.slice(0, 8)}.png`, {
        type: "image/png",
      });
      if (mobileUi && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setIgHint(
            copied
              ? "Elige Instagram en el menú. El texto con el enlace ya está copiado: pégalo en el pie o en un sticker de enlace."
              : "Elige Instagram en el menú.",
          );
          return;
        } catch (e) {
          if ((e as { name?: string })?.name === "AbortError") return;
        }
      }
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = file.name;
      a.rel = "noopener";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 0);
      setIgHint(
        `Imagen vertical descargada${copied ? " y texto copiado" : ""}. Súbela a Instagram (Stories o publicación)${copied ? " y pega el texto en el pie" : ""}.`,
      );
    } catch {
      setError("No se pudo preparar la imagen para Instagram (revisa la red).");
    } finally {
      setIgBusy(false);
    }
  }, [fetchPaths.story, fetchPng, historiaId, igCaption, mobileUi]);

  const onNativeShare = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function"
    ) {
      onCopyUrl();
      return;
    }
    track("share", { method: "native", item_id: historiaId, content_type: "historia" });
    setShareBusy(true);
    setError(null);
    try {
      await navigator.share({
        title: title.length > 120 ? `${title.slice(0, 117)}…` : title,
        url,
      });
    } catch (e) {
      const err = e as { name?: string };
      if (err?.name === "AbortError") return;
      onCopyUrl();
    } finally {
      setShareBusy(false);
    }
  }, [historiaId, onCopyUrl, title, url]);

  const hasNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const imgRowBtnClass =
    variant === "modal"
      ? "inline-flex min-h-[44px] flex-1 basis-[calc(50%-0.25rem)] items-center justify-center gap-2 rounded-xl border border-border/90 bg-bg-subtle/90 px-3 py-2 text-sm font-semibold text-fg shadow-sm transition hover:border-border hover:bg-surface disabled:opacity-60"
      : "inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-border/90 bg-bg-subtle/90 px-2 py-2 text-xs font-semibold text-fg shadow-sm transition hover:border-border disabled:opacity-60 sm:min-h-0 sm:max-w-[11rem]";

  const nativeBtnClass =
    variant === "modal"
      ? "flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border/90 bg-accent-soft/90 px-4 py-3 text-sm font-semibold text-accent-text shadow-sm transition hover:bg-accent-soft/90 disabled:opacity-60"
      : "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border/90 bg-accent-soft/90 px-3 py-2 text-xs font-semibold text-accent-text shadow-sm transition hover:bg-accent-soft/90 disabled:opacity-60 sm:min-h-0";

  const networksWrap =
    variant === "modal"
      ? "flex flex-wrap justify-center gap-2 sm:justify-start"
      : "flex flex-wrap items-center justify-end gap-2";

  return (
    <div className={variant === "modal" ? "space-y-4" : "space-y-3"}>
      {feedback ? (
        <p className="text-xs font-medium text-accent-text">
          {feedback}
        </p>
      ) : null}

      {error ? (
        <p className="text-xs font-medium text-danger-text">
          {error}
        </p>
      ) : null}

      {showIgManual ? (
        <div className="rounded-xl border border-warning/90 bg-warning-soft/90 p-3">
          <p className="mb-2 text-xs font-medium text-warning-text">
            Copia manualmente (Cmd/Ctrl+C).
          </p>
          <textarea
            readOnly
            value={igCaption}
            rows={4}
            aria-label="Texto para copiar en Instagram"
            className="w-full resize-y rounded-lg border border-warning/80 bg-surface px-2 py-1.5 text-xs text-fg"
            onFocus={(e) => e.target.select()}
          />
        </div>
      ) : null}

      {hasNativeShare ? (
        <button
          type="button"
          onClick={() => void onNativeShare()}
          disabled={shareBusy}
          className={nativeBtnClass}
        >
          <IconShareSystem className="h-5 w-5 shrink-0" />
          {shareBusy ? "Abriendo…" : mobileUi ? "Compartir…" : "Compartir con el sistema"}
        </button>
      ) : null}

      {variant === "modal" ? (
        <HistoriaShareOgPreview historiaId={historiaId} canonicalUrl={url} />
      ) : null}

      {variant === "modal" ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-fg-secondary">
            Imagen para guardar o Stories
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void onStoryImage()}
              disabled={storyBusy}
              className={imgRowBtnClass}
              title="Formato vertical para Instagram Stories u otras apps"
            >
              <IconImage className="h-5 w-5 shrink-0" />
              {storyBusy ? "…" : "Vertical (Stories)"}
            </button>
            <button
              type="button"
              onClick={() => void onShareOgPng()}
              disabled={ogBusy}
              className={imgRowBtnClass}
              title="Misma proporción que la vista previa del enlace"
            >
              <IconImage className="h-5 w-5 shrink-0" />
              {ogBusy ? "…" : "Horizontal"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => void onStoryImage()}
            disabled={storyBusy}
            className={imgRowBtnClass}
            title="Vertical (Stories)"
          >
            <IconImage className="h-4 w-4 shrink-0" />
            {storyBusy ? "…" : "Vertical"}
          </button>
          <button
            type="button"
            onClick={() => void onShareOgPng()}
            disabled={ogBusy}
            className={imgRowBtnClass}
            title="Horizontal"
          >
            <IconImage className="h-4 w-4 shrink-0" />
            {ogBusy ? "…" : "Horizontal"}
          </button>
        </div>
      )}

      <div>
        <p
          className={`mb-2 text-sm font-medium text-fg-secondary ${variant === "bar" ? "sr-only" : ""}`}
        >
          Enlace y redes
        </p>
        <div className={networksWrap}>
          <ShareMenu
            url={url}
            title={title}
            itemId={historiaId}
            contentType="historia"
            targets={["x", "whatsapp", "linkedin", "facebook", "reddit", "copy"]}
            labels={{ x: "Abrir en X", whatsapp: "Compartir en WhatsApp", linkedin: "Compartir en LinkedIn", facebook: "Compartir en Facebook", reddit: "Publicar en Reddit" }}
            icons={{
              x: <IconX />,
              whatsapp: <IconWhatsApp />,
              linkedin: <IconLinkedIn />,
              facebook: <IconFacebook />,
              reddit: <IconReddit />,
              copy: <IconLink />,
            }}
            iconOnly
            label="Compartir en redes"
          />
          <button
            type="button"
            onClick={() => void onInstagram()}
            disabled={igBusy}
            aria-label="Compartir en Instagram"
            title="Compartir en Instagram"
            className="ds-share-item w-11 justify-center !px-0 disabled:opacity-60"
          >
            <IconInstagram className="h-5 w-5" />
          </button>
        </div>
      </div>

      {igHint ? (
        <p
          role="status"
          className="rounded-xl border border-border/80 bg-bg-subtle/60 px-3 py-2.5 text-xs leading-snug text-fg-secondary"
        >
          {igHint}
        </p>
      ) : null}
    </div>
  );
}
