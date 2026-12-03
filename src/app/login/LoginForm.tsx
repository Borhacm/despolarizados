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
      <p className="text-sm leading-relaxed text-accent-text">
        {message}
      </p>
    );
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div>
        <label
          htmlFor="login-email"
          className="text-xs font-semibold text-fg-muted"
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
          className="mt-1.5 w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-base text-fg shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-focus/25 sm:text-sm"
        />
      </div>
      {message && status === "err" ? (
        <p className="text-sm text-danger-text" role="alert">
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
