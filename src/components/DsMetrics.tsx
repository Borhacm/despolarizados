"use client";

import { useEffect } from "react";
import {
  configureAnalytics,
  ga4Adapter,
  installDelegatedTracking,
  reportWebVitals,
  track,
} from "@bocalma/ds/analytics";

/**
 * Analítica de Despolarizados sobre @bocalma/ds: listener delegado `data-ev` (clics de
 * componentes de servidor, outbound_click automático), web_vital y el envío de filtros.
 * Parámetros en inglés y comunes a todas las marcas (ver docs/analytics.md).
 */
export function DsMetrics() {
  useEffect(() => {
    configureAnalytics({ brand: "despolarizados", adapters: [ga4Adapter()] });
    reportWebVitals();
    const cleanup = installDelegatedTracking();

    // Filtros del listado (StoryFilters). `search` lo emite TrackSearch en la página de resultados.
    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement | null;
      if (!form?.matches?.("form[data-filter-form]")) return;
      const data = new FormData(form);
      const q = String(data.get("q") ?? "").trim();
      const value = (k: string) => String(data.get(k) ?? "") || undefined;
      track("filter_use", {
        has_query: q.length > 0,
        outlet: value("medio"),
        bias_side: value("orientacion"),
        time_window: value("ventana"),
      });
    };
    document.addEventListener("submit", onSubmit, { capture: true });
    return () => {
      cleanup();
      document.removeEventListener("submit", onSubmit, { capture: true });
    };
  }, []);
  return null;
}
