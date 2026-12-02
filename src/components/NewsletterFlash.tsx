"use client";

import { Toast, ToastRegion } from "@bocalma/ds";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const MESSAGES: Record<string, { text: string; tone: "success" | "warning" | "danger" }> = {
  verified: {
    text: "Suscripción confirmada. Te enviaremos el resumen según la frecuencia elegida.",
    tone: "success",
  },
  unsubscribed: { text: "Te has dado de baja del boletín.", tone: "success" },
  invalid: { text: "El enlace no es válido o ha caducado.", tone: "warning" },
  error: { text: "No se pudo completar la acción. Inténtalo de nuevo más tarde.", tone: "danger" },
};

/** Aviso tras volver de un enlace del boletín (`?newsletter=…`), con el Toast de @bocalma/ds. */
function Flash({ param }: { param: keyof typeof MESSAGES }) {
  useEffect(() => {
    if (param === "verified") {
      try {
        localStorage.setItem("despolarizados_newsletter_subscribed", "1");
      } catch {
        /* ignore */
      }
    }
    const next = new URLSearchParams(window.location.search);
    next.delete("newsletter");
    const qs = next.toString();
    window.history.replaceState({}, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
  }, [param]);

  const { text, tone } = MESSAGES[param];
  return (
    <ToastRegion label="Avisos">
      <Toast tone={tone} duration={tone === "danger" ? 0 : 9000} dismissLabel="Cerrar aviso">
        {text}
      </Toast>
    </ToastRegion>
  );
}

export function NewsletterFlash() {
  const raw = useSearchParams().get("newsletter");
  // Flash quita ?newsletter de la URL y Next actualiza useSearchParams con replaceState:
  // se guarda el valor para que el aviso no desaparezca en cuanto se limpia la URL.
  const [param, setParam] = useState<string | null>(null);
  if (raw && raw !== param && raw in MESSAGES) setParam(raw);
  if (!param) return null;
  return <Flash key={param} param={param as keyof typeof MESSAGES} />;
}
