"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// template dibuat ulang di setiap perpindahan halaman, jadi animasi masuk berjalan tiap kali.
// /admin hanya fade: elemen position:fixed (sidebar, drawer) tidak boleh ikut bergeser oleh transform.
export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <div className={path.startsWith("/admin") ? "page-fade" : "page-enter"}>{children}</div>;
}