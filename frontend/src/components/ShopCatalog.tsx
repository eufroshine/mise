"use client";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";
import { CATEGORIES, rupiah, type Product } from "@/lib/shop";
import { useCart } from "@/stores/cart";

const SIZE_GUIDE = [["S", 56, 69, 52], ["M", 58, 71, 54], ["L", 60, 73, 56], ["XL", 62, 75, 58]];
const pill = (on: boolean) =>
  `rounded-lg border px-4 py-2 text-sm font-semibold transition ${on ? "border-charcoal bg-charcoal text-offwhite" : "border-silver hover:border-charcoal"}`;

function Photo({ p }: { p: Product }) {
  return p.image_url ? (
    <Image src={p.image_url} alt={p.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <span className="ph absolute inset-0 flex items-center justify-center text-8xl font-extrabold text-offwhite">{p.name[0]}</span>
  );
}

function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden"; // halaman di belakang tidak ikut scroll
    return () => {
      removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);
  // portal ke body: transform dari transisi halaman membuat "fixed" tidak menempel ke layar
  return createPortal(
    <div className="page-fade fixed inset-0 z-[55] flex items-center justify-center bg-charcoal/50 p-4" data-lenis-prevent onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-xl bg-offwhite p-6">
        <button aria-label="Tutup" onClick={onClose} className="absolute right-4 top-3 z-10">✕</button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

function QuickView({ p, onClose }: { p: Product; onClose: () => void }) {
  const { add, setOpen } = useCart();
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [qty, setQty] = useState(1);
  const ready = p.stock > 0 && (!p.sizes?.length || !!size) && (!p.colors?.length || !!color);

  return (
    <Modal label={p.name} onClose={onClose}>
      <div className="grid gap-6 pt-6 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden bg-silver"><Photo p={p} /></div>
        <div>
          <h2 className="text-2xl font-extrabold">{p.name}</h2>
          <p className="mt-1 text-lg font-bold">{rupiah(p.price)}</p>
          {!!p.sizes?.length && (
            <div className="mt-5 flex flex-wrap gap-2">
              {p.sizes.map((s) => <button key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={pill(size === s)}>{s}</button>)}
            </div>
          )}
          {!!p.colors?.length && (
            <div className="mt-4 flex flex-wrap gap-2">
              {p.colors.map((c) => (
                <button key={c.name} aria-pressed={color === c.name} onClick={() => setColor(c.name)} className={`${pill(color === c.name)} flex items-center gap-2`}>
                  <span className="h-3 w-3 border border-silver" style={{ background: c.hex }} />{c.name}
                </button>
              ))}
            </div>
          )}
          <div className="mt-5 flex items-center gap-4">
            <button aria-label="Kurangi" className={pill(false)} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button aria-label="Tambah" className={pill(false)} onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
          </div>
          <button disabled={!ready} onClick={() => { add(p, { size, color, qty }); onClose(); setOpen(true); }}
            className="mt-6 w-full bg-charcoal py-3 font-semibold text-offwhite hover:bg-slate disabled:opacity-40">
            {!p.stock ? "Stok habis" : ready ? "Tambah ke keranjang" : "Pilih varian dulu"}
          </button>
          <Link href={`/shop/${p.id}`} className="mt-3 block text-center text-sm underline">Lihat detail produk</Link>
        </div>
      </div>
    </Modal>
  );
}

export default function ShopCatalog({ products, category, error }: { products: Product[]; category: string; error: boolean }) {
  const { add, setOpen } = useCart();
  const [q, setQ] = useState("");
  const [size, setSize] = useState("");
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState<Product | null>(null);
  const [guide, setGuide] = useState(false);

  const list = products
    .filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()) && (!size || !p.sizes?.length || p.sizes.includes(size)))
    .sort((a, b) => sort === "asc" ? a.price - b.price : sort === "desc" ? b.price - a.price : sort === "new" ? b.id - a.id : 0);
  const reset = () => { setQ(""); setSize(""); setSort("featured"); };
  const title = CATEGORIES.find((c) => c.slug === category)?.name ?? "Shop All";

  return (
    <main>
      <section className="relative overflow-hidden border-b border-silver">
        <div className="relative h-56 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[58%] md:[clip-path:polygon(28%_0,100%_0,100%_100%,0_100%,10%_55%,32%_42%)]">
          <Image src="/shop-hero.jpg" alt="Dua model memakai koleksi mise" fill priority sizes="(min-width: 768px) 58vw, 100vw" className="object-cover object-[75%_20%]" />
        </div>
        <div className="mx-auto max-w-7xl px-6 py-12 md:py-24">
          <p className="flex items-center gap-3 text-xs font-semibold tracking-widest text-steel"><span className="h-px w-10 bg-steel" />SHOP OUR COLLECTION</p>
          <h1 className="mt-4 text-5xl font-extrabold tracking-tight md:text-7xl">{title}</h1>
          <p className="mt-4 max-w-sm text-slate">Pakaian esensial monokrom untuk dipakai setiap hari.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 pb-16">
      <div className="flex justify-end gap-4 pt-4 text-sm">
        <span>{list.length} dari {products.length} produk</span>
        <button onClick={() => setGuide(true)} className="underline">Panduan ukuran</button>
      </div>

      <div className="space-y-4 border-b border-silver py-6">
        <div className="flex flex-col gap-4">
          <nav aria-label="Kategori" className="flex flex-wrap gap-2">
            {[{ slug: "", name: "Semua" }, ...CATEGORIES].map((c) => (
              <Link key={c.slug} scroll={false} href={c.slug ? `/shop?c=${c.slug}` : "/shop"} className={pill(c.slug === category)}>{c.name}</Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk" aria-label="Cari produk" className="flex-1 rounded-lg border border-silver px-4 py-3 text-sm" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan" className="rounded-lg border border-silver px-4 py-3 text-sm font-semibold">
              <option value="featured">Unggulan</option>
              <option value="new">Terbaru</option>
              <option value="asc">Harga terendah</option>
              <option value="desc">Harga tertinggi</option>
            </select>
          </div>
        </div>
        <div role="group" aria-label="Ukuran" className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className="text-sm text-steel">Ukuran:</span>
          {["", "S", "M", "L", "XL"].map((s) => <button key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={pill(size === s)}>{s || "Semua ukuran"}</button>)}
        </div>
      </div>

      {error && <p className="mt-12">Produk gagal dimuat. Pastikan backend berjalan, lalu muat ulang.</p>}
      {!error && !list.length && (
        <p className="mt-12">Tidak ada produk yang cocok. <button onClick={reset} className="underline">Hapus filter</button></p>
      )}
      <ul className="mt-10 grid gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => {
          const options = !!(p.sizes?.length || p.colors?.length);
          return (
            <li key={p.id}>
              <button onClick={() => setView(p)} aria-label={`Lihat cepat ${p.name}`} className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-silver">
                <Photo p={p} />
                {p.stock <= 5 && <span className="absolute left-3 top-3 rounded-full bg-charcoal px-3 py-1 text-xs text-offwhite">{p.stock ? `Sisa ${p.stock}` : "Habis"}</span>}
                <span className="absolute inset-x-3 bottom-3 flex justify-between bg-offwhite/95 px-3 py-2 text-xs font-bold opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span>{p.sizes?.join(" · ")}</span><span className="ml-auto">Lihat cepat</span>
                </span>
              </button>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-slate"><Link href={`/shop/${p.id}`}>{p.name}</Link></h2>
                  <p className="font-extrabold">{rupiah(p.price)}</p>
                </div>
                <button disabled={!p.stock} onClick={() => { if (options) return setView(p); add(p); setOpen(true); }}
                  aria-label={`${options ? "Pilih varian" : "Tambah"} ${p.name}`}
                  className="mt-3 h-10 w-10 shrink-0 rounded-full bg-charcoal text-offwhite hover:bg-slate disabled:opacity-40">
                  →
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      </div>

      {view && <QuickView p={view} onClose={() => setView(null)} />}
      {guide && (
        <Modal label="Panduan ukuran" onClose={() => setGuide(false)}>
          <h2 className="text-xl font-extrabold">Panduan ukuran (cm)</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead><tr>{["Ukuran", "Lebar dada", "Panjang", "Bahu"].map((h) => <th key={h} className="py-2">{h}</th>)}</tr></thead>
            <tbody>{SIZE_GUIDE.map((r) => <tr key={r[0]} className="border-t border-silver">{r.map((v, i) => <td key={i} className="py-2">{v}</td>)}</tr>)}</tbody>
          </table>
        </Modal>
      )}
    </main>
  );
}