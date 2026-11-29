"use client";

import { ChevronDown, LayoutGrid, Package, Settings, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Account } from "@/types/product";
import LogoutButton from "./LogoutButton";

export default function Navbar({ account }: { account: Account }) {
  const pathname = usePathname();
  const onCatalog = pathname === "/";
  const onAdmin = pathname === "/admin";
  const onProduct = pathname.startsWith("/products/");
  const admin = account.role === "ADMIN";
  return (
    <header className="shop-sidebar" data-admin-view={onAdmin} data-catalog-view={onCatalog} data-product-view={onProduct}>
      <Link href="/" className="shop-logo">
        <span className="shop-logo-symbol"><Store size={22} aria-hidden="true" /></span>
        <span>Minimercado</span>
      </Link>
      <nav className="shop-navigation" aria-label="Navegación principal">
        <Link href="/" aria-current={onCatalog ? "page" : undefined} data-active={!onAdmin}>
          <span hidden={!onCatalog && !onAdmin && !onProduct} aria-hidden="true"><LayoutGrid size={18} /></span>
          <span>Catálogo</span>
        </Link>
        {admin && (
          <Link href="/admin" aria-current={onAdmin ? "page" : undefined} data-active={onAdmin}>
            <span hidden={!onAdmin && !onCatalog && !onProduct} aria-hidden="true"><Settings size={18} /></span>
            <span>Administración</span>
          </Link>
        )}
        {onAdmin && <span className="admin-nav-role"><Package size={17} aria-hidden="true" /><span>Administrador</span></span>}
      </nav>
      <div className="shop-account">
        {!onAdmin && !onCatalog && !onProduct && <span className="shop-role">{admin ? "Administrador" : "Cliente"}</span>}
        <LogoutButton showIcon={onAdmin || onCatalog} />
        {onAdmin && (
          <details className="admin-profile">
            <summary>
              <span className="admin-profile-icon"><Store size={20} aria-hidden="true" /></span>
              <span><strong>Minimercado</strong><small>Administrador</small></span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="admin-profile-details">{account.email}</div>
          </details>
        )}
      </div>
    </header>
  );
}
