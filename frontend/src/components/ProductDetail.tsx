"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { rupiah, type Product } from "@/lib/shop";
import { useCart } from "@/stores/cart";

export default function ProductDetail({ p }: { p: Product }) {
  const add = useCart((s) => s.add);
  const sizes = p.sizes ?? [];
  const colors = p.colors ?? [];
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [added, setAdded] = useState(false);
  const ready = p.stock > 0 && (!sizes.length || !!size) && (!colors.length || !!color);

  function submit() {
    add(p, { size, color });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/shop" className="text-sm text-slate underline">← Kembali ke Shop</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden bg-silver">
          {p.image_url ? (
            <Image src={p.image_url} alt={p.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          ) : (
            <div className="ph absolute inset-0"><span className="absolute bottom-4 left-6 text-9xl font-extrabold text-offwhite/70">{p.name[0]}</span></div>
          )}
        </div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">{p.name}</h1>
          <p className="mt-3 text-2xl font-bold">{rupiah(p.price)}</p>
          <p className="mt-2 text-sm text-steel">{p.stock > 0 ? (p.stock <= 5 ? `Sisa ${p.stock}` : "Stok tersedia") : "Stok habis"}</p>

          {!!colors.length && (
            <div className="mt-8">
              <p className="text-sm font-semibold">Warna{color && <span className="font-normal text-slate">: {color}</span>}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={color === c.name} onClick={() => setColor(c.name)}
                    className={`h-10 w-10 border border-silver ${color === c.name ? "outline outline-2 outline-offset-2 outline-charcoal" : ""}`}
                    style={{ background: c.hex }} />
                ))}
              </div>
            </div>
          )}

          {!!sizes.length && (
            <div className="mt-8">
              <p className="text-sm font-semibold">Ukuran{size && <span className="font-normal text-slate">: {size}</span>}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}
                    className={`min-w-12 border px-4 py-2.5 text-sm font-semibold transition ${size === s ? "border-charcoal bg-charcoal text-offwhite" : "border-silver hover:border-charcoal"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button disabled={!ready} onClick={submit} className="mt-10 w-full bg-charcoal py-4 font-semibold text-offwhite transition hover:bg-slate disabled:opacity-40">
            {p.stock === 0 ? "Stok habis" : !ready ? "Pilih warna dan ukuran" : added ? "✓ Masuk keranjang" : "Tambah ke keranjang"}
          </button>
          {added && <Link href="/checkout" className="mt-3 block text-center text-sm underline">Lihat keranjang</Link>}
        </div>
      </div>
    </main>
  );
}