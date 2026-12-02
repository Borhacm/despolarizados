"use client";

import { createBrowserSupabase } from "@/lib/supabase/browser";
import { useCallback, useState } from "react";
import { track } from "@/lib/analytics";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "err">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setStatus("loading");
      setMessage(null);
      try {
        const supabase = createBrowserSupabase();
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/feed`,
          },
        });
        if (error) {
          track("form_error", { form_id: "login", error_type: "server" });
          setStatus("err");
          setMessage(error.message);
          return;
        }
        setStatus("done");
        setMessage(
          "Revisa tu bandeja: te hemos enviado un enlace para entrar.",
        );
      } catch {
        track("form_error", { form_id: "login", error_type: "network" });
        setStatus("err");
        setMessage("Error de red. Inténtalo de nuevo.");
      }
    },
    [email],
  );

  if (status === "done") {
    return (
      <p className="text-sm leading-relaxed text-emerald-800 dark:text-emerald-200">
        {message}
      </p>
    );
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div>
        <label
          htmlFor="login-email"
          className="text-xs font-semibold uppercase tracking-[0.14em] text-fg-muted dark:text-zinc-400"
        >
          Correo
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
          className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>
      {message && status === "err" ? (
        <p className="text-sm text-danger-text dark:text-red-400" role="alert">
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={status === "loading"}
        className="min-h-[48px] w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-fg shadow-sm transition hover:bg-accent-hover disabled:opacity-60"
      >
        {status === "loading" ? "Enviando…" : "Enviar enlace de acceso"}
      </button>
    </form>
  );
}
