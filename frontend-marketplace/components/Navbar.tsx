import Link from "next/link";
import { currentAccount } from "@/lib/session";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const account = await currentAccount().catch(() => null);
  return (
    <header className="border-b border-indigo-950/10 bg-white">
      <nav aria-label="Navegación principal" className="shell flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
          <span className="brand-mark" aria-hidden="true">M</span>
          Mini Marketplace
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold sm:gap-6">
          {account ? (
            <>
              <Link href="/" className="hover:text-indigo-700">Catálogo</Link>
              {account.role === "ADMIN" && <Link href="/admin" className="hover:text-indigo-700">Administración</Link>}
              <LogoutButton />
            </>
          ) : <Link href="/login" className="secondary">Iniciar sesión</Link>}
        </div>
      </nav>
    </header>
  );
}
