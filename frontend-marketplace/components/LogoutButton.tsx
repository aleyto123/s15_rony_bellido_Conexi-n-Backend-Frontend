"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

export default function LogoutButton({ showIcon = false }: { showIcon?: boolean }) {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function logout() {
    if (busy) return;
    setError(false);
    setBusy(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok && response.status !== 401) throw new Error();
      window.location.assign(new URL("/login", window.location.origin));
    } catch {
      setBusy(false);
      setError(true);
    }
  }
  return (
    <div>
      <button type="button" className="secondary" onClick={logout} disabled={busy}>
        <span hidden={!showIcon} aria-hidden="true"><LogOut size={17} /></span>
        <span>Cerrar sesión</span>
      </button>
      {error && <p className="mt-1 text-xs text-red-800" role="alert">No se pudo cerrar sesión.</p>}
    </div>
  );
}
