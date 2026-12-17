"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/stores/cart";

const nav = [["Home", "/"], ["Shop", "/shop"], ["About", "/about"], ["Contact", "/contact"]];

const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const BagIcon = () => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

export default function Header() {
  const path = usePathname();
  const overlay = path === "/"; // di beranda, navbar menimpa hero
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [me, setMe] = useState<string | null>(null);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const openCart = useCart((s) => s.setOpen);

  useEffect(() => setReady(true), []);

  // posisi garis bawah mengikuti link yang aktif
  const navRef = useRef<HTMLElement>(null);
  const [line, setLine] = useState({ left: 0, width: 0 });
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const move = () => {
      const a = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setLine((old) => (a ? { left: a.offsetLeft, width: a.offsetWidth } : { left: old.left, width: 0 }));
    };
    move();
    const ro = new ResizeObserver(move); // ukuran layar berubah atau font baru termuat
    ro.observe(nav);
    return () => ro.disconnect();
  }, [path]);
  useEffect(() => {
    fetch("/account-api/me").then((r) => (r.ok ? r.json() : null)).then((u) => setMe(u?.name ?? null)).catch(() => setMe(null));
  }, [path]);
  useEffect(() => {
    if (!overlay) return;
    // hero dipin setinggi 240vh: navbar jadi solid saat hero hampir selesai
    const onScroll = () => setScrolled(scrollY > innerHeight * 1.2);
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [overlay]);

  const solid = !overlay || scrolled || open;
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const shown = ready ? count : 0; // badge hanya muncul jika ada isi keranjang
  async function logout() {
    try {
      await fetch("/account-api/logout", { method: "POST" });
    } catch {}
    window.location.assign("/");
  }

  const btn = "items-center gap-2 border px-4 py-2 text-sm font-semibold transition";
  const loginBtn = solid
    ? "border-charcoal bg-charcoal text-offwhite hover:border-slate hover:bg-slate"
    : "border-offwhite bg-offwhite text-charcoal hover:border-silver hover:bg-silver";
  const accountBtn = solid
    ? "border-charcoal text-charcoal hover:bg-charcoal hover:text-offwhite"
    : "border-offwhite/70 text-offwhite hover:bg-offwhite hover:text-charcoal";

  return (
    <header className={`${overlay ? "fixed inset-x-0" : "sticky"} top-0 z-50`}>
      <div className={`border-b transition-colors duration-300 ${solid ? "border-silver bg-offwhite/95 text-charcoal" : "border-transparent bg-transparent text-offwhite"}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="text-3xl font-extrabold tracking-tight">mise</Link>
          <nav ref={navRef} aria-label="Utama" className="relative hidden gap-10 md:flex">
            {nav.map(([l, h]) => (
              <Link key={l} href={h} aria-current={active(h) ? "page" : undefined}
                className={`py-1.5 text-sm transition ${active(h) ? "font-semibold" : "hover:opacity-70"}`}>
                {l}
              </Link>
            ))}
            <span aria-hidden className={`absolute bottom-0 h-0.5 transition-all duration-300 ease-out motion-reduce:transition-none ${solid ? "bg-charcoal" : "bg-offwhite"}`}
              style={{ left: line.left, width: line.width }} />
          </nav>
          <div className="flex items-center gap-4">
            {me ? (
              <>
                <Link href="/account" className={`${btn} ${accountBtn} hidden md:inline-flex`}><UserIcon />{me.split(" ")[0]}</Link>
                <button onClick={logout} className="hidden text-sm underline md:inline">Keluar</button>
              </>
            ) : (
              <Link href="/login" className={`${btn} ${loginBtn} hidden md:inline-flex`}><UserIcon />Masuk</Link>
            )}
            <button type="button" onClick={() => openCart(true)} aria-label={shown ? `Keranjang, ${shown} barang` : "Keranjang"} className="relative p-1">
              <BagIcon />
              {shown > 0 && (
                <span className={`absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center px-1 text-[10px] font-bold leading-none ${solid ? "bg-charcoal text-offwhite" : "bg-offwhite text-charcoal"}`}>
                  {shown > 99 ? "99+" : shown}
                </span>
              )}
            </button>
            <button type="button" className="p-1 md:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
              </svg>
            </button>
          </div>
        </div>
        {/* selalu dirender supaya buka dan tutupnya bisa dianimasikan */}
        <div className={`grid transition-all duration-300 ease-out md:hidden ${open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}>
          <div className="overflow-hidden">
          <nav aria-label="Menu mobile" className="border-t border-silver px-6 py-3">
            {nav.map(([l, h]) => (
              <Link key={l} href={h} onClick={() => setOpen(false)}
                className={`block py-3 text-xl ${active(h) ? "font-extrabold" : "font-medium text-slate"}`}>
                {l}
              </Link>
            ))}
            {me && <Link href="/account" onClick={() => setOpen(false)} className="block py-3 text-xl font-medium text-slate">Akun</Link>}
            {me && <button onClick={logout} className="block py-3 text-xl font-medium text-slate">Keluar</button>}
            {!me && (
              <Link href="/login" onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center gap-2 bg-charcoal py-3 text-sm font-semibold text-offwhite">
                <UserIcon />Masuk
              </Link>
            )}
          </nav>
          </div>
        </div>
      </div>
    </header>
  );
}