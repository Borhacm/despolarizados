"use client";

import {
  syncSeedMediosAction,
  type SyncSeedMediosState,
} from "@/app/admin/medios/actions";
import { MEDIOS_SEED } from "@/data/medios-seed";
import Link from "next/link";
import { useActionState } from "react";

const initial: SyncSeedMediosState = null;

export function SeedMediosForm() {
  const [state, formAction, isPending] = useActionState(
    syncSeedMediosAction,
    initial,
  );

  return (
    <div className="rounded-2xl border border-border bg-bg-subtle/80 p-6">
      <h2 className="text-lg font-semibold text-fg">
        Cargar catálogo semilla en Supabase
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">
        Inserta o actualiza <strong>{MEDIOS_SEED.length} medios</strong> (misma lista
        que el repo).
        Úsalo si añadimos medios nuevos y no has vuelto a ejecutar el SQL en el
        panel de Supabase.
      </p>

      <form action={formAction} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="seedAdminSecret"
            className="block text-sm font-medium text-fg"
          >
            Clave (ADMIN_SECRET o CRON_SECRET)
          </label>
          <input
            id="seedAdminSecret"
            name="adminSecret"
            type="password"
            required
            autoComplete="off"
            className="mt-2 w-full max-w-md rounded-xl border border-border bg-surface px-3 py-2 text-base sm:text-sm"
          />
        </div>

        {state && !state.ok ? (
          <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-text">
            {state.error}
          </p>
        ) : null}

        {state && state.ok ? (
          <p className="rounded-xl border border-border bg-accent-soft px-3 py-2 text-sm text-accent-text">
            Listo: {state.count} medios sincronizados.{" "}
            <Link
              href="/medios"
              className="font-semibold text-accent-text underline"
            >
              Ver catálogo
            </Link>
            .
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[48px] rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg shadow-sm hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
        >
          {isPending
            ? "Sincronizando…"
            : `Sincronizar ${MEDIOS_SEED.length} medios semilla`}
        </button>
      </form>
    </div>
  );
}
