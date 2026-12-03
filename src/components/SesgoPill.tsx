import { sesgoLabelShort } from "@/lib/sesgo";

/** Pastilla Izq / Centro / Der al estilo Ground News. */
export function SesgoPill({ sesgo }: { sesgo: string }) {
  const short = sesgoLabelShort(sesgo);
  const p = short.toLowerCase();
  const cls =
    p === "izquierda"
      ? "bg-spectrum-left-soft text-spectrum-left-text ring-spectrum-left/35"
      : p === "derecha"
        ? "bg-spectrum-right-soft text-spectrum-right-text ring-spectrum-right/35"
        : "bg-spectrum-center-soft text-spectrum-center-text ring-spectrum-center/35";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ${cls}`}
    >
      {short}
    </span>
  );
}
