"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";

// Halaman ini punya layout sendiri, tanpa navbar dan footer toko.
const BARE = ["/admin", "/login", "/register", "/onboarding"];

export default function Chrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (BARE.some((p) => path.startsWith(p))) return <>{children}</>;
  return (
    <>
      <Header />
      {children}
      <Footer />
      <CartDrawer />
    </>
  );
}