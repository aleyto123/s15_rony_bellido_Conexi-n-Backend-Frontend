import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { requireAccount } from "@/lib/session";
import "./workspace.css";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const account = await requireAccount();
  return (
    <div className="shop shop-frame">
      <Navbar account={account} />
      <div className="shop-main">
        <main className="shop-content">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
