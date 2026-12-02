"use client";

import { useEffect } from "react";
import { trackSearch } from "@bocalma/ds/analytics";

/**
 * Emite `search {search_term, results_count}` (y `search_no_results` si no hay nada) cuando la
 * página de resultados ya conoce el recuento. `results_count` es el de la primera página.
 */
export function TrackSearch({ term, count }: { term: string; count: number }) {
  useEffect(() => {
    trackSearch(term.slice(0, 100), count);
  }, [term, count]);
  return null;
}
