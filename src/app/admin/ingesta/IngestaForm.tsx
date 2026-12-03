"use client";

import {
  runIngestaAction,
  type IngestaState,
} from "@/app/admin/ingesta/actions";
import Link from "next/link";
import { useActionState } from "react";

const initial: IngestaState = null;

export function IngestaForm() {
  const [state, formAction, isPending] = useActionState(
    runIngestaAction,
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

      {state && !state.ok ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-text">
          {state.error}
        </p>
      ) : null}

      {state && state.ok ? (
        <div className="rounded-xl border border-border bg-accent-soft px-3 py-3 text-sm text-accent-text">
          <p className="font-medium">Ingesta terminada</p>
          <ul className="mt-2 list-inside list-disc space-y-1 font-mono text-xs">
            <li>
              Agrupación:{" "}
              {state.result.clusterMode === "lexical"
                ? "léxica (sin OpenAI)"
                : "OpenAI embeddings"}
            </li>
            <li>Feeds: {state.result.feedsProcessed}</li>
            <li>Ítems vistos: {state.result.itemsSeen}</li>
            <li>Artículos insertados: {state.result.articlesInserted}</li>
            <li>Duplicados omitidos: {state.result.skippedDuplicate}</li>
            {state.result.errors.length ? (
              <li className="text-danger-text">
                Errores: {state.result.errors.length}
              </li>
            ) : null}
          </ul>
          {state.result.errors.length ? (
            <pre className="mt-4 max-h-48 overflow-auto rounded-lg bg-surface/80 p-2 text-xs">
              {state.result.errors.join("\n")}
            </pre>
          ) : null}
          <p className="mt-4">
            <Link
              href="/"
              className="font-medium text-accent-text underline"
            >
              Ver historias
            </Link>
          </p>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] w-full rounded-xl bg-inverse-bg px-4 py-3 text-sm font-semibold text-inverse-fg hover:bg-inverse-bg disabled:opacity-60"
      >
        {isPending ? "Ingestando…" : "Ejecutar ingesta ahora"}
      </button>
    </form>
  );
}
