"use client";

import { useEffect } from "react";
import { configureAnalytics, ga4Adapter, reportWebVitals } from "@bocalma/ds/analytics";

/**
 * Métricas por defecto de @bocalma/ds que Despolarizados aún no medía: web_vital (LCP, INP, CLS,
 * TTFB con su elemento causante) y page_not_found. No instala el listener data-ev del DS porque
 * AnalyticsEvents.tsx ya cubre los clics; la migración completa queda para la fase 2.
 */
export function DsMetrics() {
  useEffect(() => {
    configureAnalytics({ brand: "despolarizados", adapters: [ga4Adapter()] });
    reportWebVitals();
  }, []);
  return null;
}
