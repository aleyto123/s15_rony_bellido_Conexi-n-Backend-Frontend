"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Account, ApiResponse } from "@/types/product";

export default function AuthForm({ register = false }: { register?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
    <section className="panel mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">{register ? "Crear cuenta" : "Iniciar sesión"}</h1>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block font-medium">Correo electrónico
          <input className="field" type="email" name="email" required maxLength={254} autoComplete="email" />
        </label>
        <label className="block font-medium">Contraseña
          <input className="field" type="password" name="password" required minLength={register ? 10 : undefined} maxLength={128} autoComplete={register ? "new-password" : "current-password"} />
        </label>
        {register && <p className="text-sm text-slate-600">Usa al menos 10 caracteres.</p>}
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <button className="action w-full" type="submit" disabled={busy}>{register ? "Crear cuenta" : "Entrar"}</button>
      </form>
      <p className="mt-5 text-sm"><Link className="font-semibold text-indigo-800 underline" href={register ? "/login" : "/register"}>{register ? "Ya tengo cuenta" : "Crear una cuenta"}</Link></p>
    </section>
  );
}
