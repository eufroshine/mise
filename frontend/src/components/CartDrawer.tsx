"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { rupiah } from "@/lib/shop";
import { useCart } from "@/stores/cart";

const FREE_SHIPPING = 500_000;

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const [ready, setReady] = useState(false); // hindari beda render server dan localStorage
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [setOpen]);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  if (!ready) return null;

  const total = items.reduce((n, i) => n + i.price * i.qty, 0);
  const step = "h-7 w-7 font-bold hover:bg-silver disabled:opacity-30";

  return (
    <div className={`fixed inset-0 z-[60] flex justify-end bg-charcoal/50 transition-all duration-300 ${open ? "visible opacity-100" : "invisible opacity-0"}`} data-lenis-prevent onClick={() => setOpen(false)}>
      <aside role="dialog" aria-modal="true" aria-label="Keranjang" onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full max-w-md flex-col bg-offwhite text-charcoal transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-silver px-6 py-5">
          <h2 className="text-lg font-extrabold">Keranjang</h2>
          <button aria-label="Tutup keranjang" onClick={() => setOpen(false)}>✕</button>
        </div>
        <div className="border-b border-silver px-6 py-3 text-sm">
          <p>{total >= FREE_SHIPPING ? "Kamu dapat gratis ongkir" : `Tambah ${rupiah(FREE_SHIPPING - total)} lagi untuk gratis ongkir`}</p>
          <div className="mt-2 h-1 bg-silver">
            <div className="h-full bg-charcoal transition-all" style={{ width: `${Math.min(100, (total / FREE_SHIPPING) * 100)}%` }} />
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto overscroll-contain px-6">
          {!items.length && <li className="py-12 text-center text-slate">Keranjang masih kosong.</li>}
          {items.map((i) => (
            <li key={i.key} className="border-b border-silver py-4">
              <div className="flex justify-between gap-3">
                <p className="font-semibold">{i.name}</p>
                <button onClick={() => remove(i.key)} className="text-sm underline">Hapus</button>
              </div>
              <p className="text-sm text-slate">{[i.size, i.color].filter(Boolean).join(", ")}</p>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center border border-silver">
                  <button aria-label="Kurangi" className={step} onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                  <span className="w-8 text-center text-sm">{i.qty}</span>
                  <button aria-label="Tambah" className={step} disabled={i.qty >= i.stock} onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                </div>
                <p className="font-bold">{rupiah(i.price * i.qty)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-silver px-6 py-5">
          <p className="flex justify-between font-extrabold"><span>Subtotal</span><span>{rupiah(total)}</span></p>
          {!!items.length && (
            <Link href="/checkout" onClick={() => setOpen(false)} className="mt-4 block bg-charcoal py-3 text-center font-semibold text-offwhite hover:bg-slate">
              Lanjut ke checkout
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}