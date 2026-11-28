"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Account, ApiResponse } from "@/types/product";

export default function AuthForm({ register = false }: { register?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") })
      });
      const result: ApiResponse<Account> = await response.json();
      if (!result.success) throw new Error(result.message);
      window.location.assign(result.data.role === "ADMIN" ? "/admin" : "/");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No se pudo iniciar la sesión.");
      setBusy(false);
    }
  }

  return (
    <section className="mm-login-card" aria-labelledby="auth-title">
      <h1 className="mm-login-title" id="auth-title">
        {register ? "Crear cuenta" : "Iniciar sesión"}
      </h1>
      <form className="mm-login-form" onSubmit={submit}>
        <div>
          <label className="mm-login-label" htmlFor="auth-email">Correo electrónico</label>
          <div className="mm-login-fieldBox">
            {(
              <svg className="mm-login-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" />
              </svg>
            )}
            <input id="auth-email" type="email" name="email" placeholder={register ? undefined : "Correo electrónico"} required maxLength={254} autoComplete="email" />
          </div>
        </div>
        <div>
          <label className="mm-login-label" htmlFor="auth-password">Contraseña</label>
          <div className="mm-login-fieldBox">
            {(
              <svg className="mm-login-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="4.5" y="10" width="15" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" strokeLinecap="round" />
              </svg>
            )}
            <input id="auth-password" type={showPassword ? "text" : "password"} name="password" placeholder={register ? undefined : "Contraseña"} required minLength={register ? 10 : undefined} maxLength={128} autoComplete={register ? "new-password" : "current-password"} />
            {(
              <button className="mm-login-toggle" type="button" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-controls="auth-password" onClick={() => setShowPassword((visible) => !visible)}>
                <svg className="mm-login-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" />
                  {showPassword && <path d="m3 3 18 18" strokeLinecap="round" />}
                </svg>
              </button>
            )}
          </div>
        </div>
        {register && <p className="text-sm text-slate-600">Usa al menos 10 caracteres.</p>}
        {error && <p role="alert" className="mm-login-error">{error}</p>}
        <button className="mm-login-submit" type="submit" disabled={busy}>
          {register ? "Crear cuenta" : busy ? "Entrando…" : "Entrar"} {!register && <span aria-hidden="true">→</span>}
        </button>
      </form>
      <Link className="mm-login-register" href={register ? "/login" : "/register"}>
        {register ? "Ya tengo cuenta" : "Crear una cuenta"}
      </Link>
    </section>
  );
}
