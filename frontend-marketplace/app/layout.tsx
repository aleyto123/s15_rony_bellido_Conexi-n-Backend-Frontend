import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Mini Marketplace", template: "%s | Mini Marketplace" },
  description: "Catálogo y administración de productos del Laboratorio 15."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <Navbar />
        <main className="shell grow py-10 sm:py-14">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
