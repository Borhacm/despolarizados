"use client";

import {
  mergeHistoriasAction,
  type MergeHistoriasState,
} from "@/app/admin/historias/actions";
import { useActionState } from "react";

const initial: MergeHistoriasState = null;

export function MergeHistoriasForm() {
  const [state, formAction, isPending] = useActionState(
    mergeHistoriasAction,
    initial,
  );

  return (
    <form action={formAction} className="mx-auto max-w-lg space-y-5">
      <div>
        <label
          htmlFor="adminSecret"
          className="block text-sm font-medium text-fg"
        >
          Clave (ADMIN_SECRET o CRON_SECRET)
        </label>
        <input
          id="adminSecret"
          name="adminSecret"
          type="password"
          required
          autoComplete="off"
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 text-base sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="targetHistoriaId"
          className="block text-sm font-medium text-fg"
        >
          Historia que conservas (destino)
        </label>
        <p className="mt-1 text-xs text-fg-muted">
          UUID de la página que quieres mantener (p. ej. copiado de la URL{" "}
          <code className="font-mono">/historia/[id]</code>).
        </p>
        <input
          id="targetHistoriaId"
          name="targetHistoriaId"
          type="text"
          required
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-base sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="sourceHistoriaId"
          className="block text-sm font-medium text-fg"
        >
          Historia que se fusiona y elimina (origen)
        </label>
        <p className="mt-1 text-xs text-fg-muted">
          Todos sus artículos pasan al destino; esta fila se borra.
        </p>
        <input
          id="sourceHistoriaId"
          name="sourceHistoriaId"
          type="text"
          required
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-base sm:text-sm"
        />
      </div>

      {state && !state.ok ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-text">
          {state.error}
        </p>
      ) : null}

      {state && state.ok ? (
        <div className="rounded-xl border border-border bg-accent-soft px-3 py-3 text-sm text-accent-text">
          <p className="font-medium">Fusión correcta</p>
          <ul className="mt-2 list-inside list-disc space-y-1 font-mono text-xs">
            <li>Artículos movidos: {state.articlesMoved}</li>
            <li>Historia conservada: {state.targetId}</li>
            <li>Eliminada: {state.removedHistoriaId}</li>
          </ul>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition hover:bg-accent-hover disabled:opacity-60"
      >
        {isPending ? "Fusionando…" : "Fusionar historias"}
      </button>
    </form>
  );
}
