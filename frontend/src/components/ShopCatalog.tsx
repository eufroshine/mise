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
    <Image src={p.image_url} alt={p.name} fill sizes="(min-width: 1024px) 33vw, 50vw"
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

const SORTS = [["featured", "Unggulan"], ["new", "Terbaru"], ["asc", "Harga terendah"], ["desc", "Harga tertinggi"]];
// di HP: satu baris yang bisa digeser; di layar lebar: turun baris seperti biasa
const strip = "-mx-6 flex gap-2 overflow-x-auto whitespace-nowrap px-6 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0";

// dropdown sendiri, karena daftar pilihan <select> bawaan tidak bisa diberi tema
function SortMenu({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative sm:w-52" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-expanded={open} onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-silver px-4 py-3 text-sm font-semibold hover:border-charcoal">
        {SORTS.find(([v]) => v === value)?.[1]}
        <span className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      <ul className={`absolute inset-x-0 top-full z-20 mt-2 rounded-lg border border-silver bg-offwhite p-1 shadow-lg transition-all duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        {SORTS.map(([v, label]) => (
          <li key={v}>
            <button type="button" aria-pressed={v === value} onClick={(e) => { e.currentTarget.focus(); onChange(v); setOpen(false); }}
              className={`w-full rounded-md px-3 py-2 text-left text-sm ${v === value ? "bg-charcoal font-semibold text-offwhite" : "hover:bg-silver"}`}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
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
          {p.description && <p className="mt-3 text-sm leading-relaxed text-slate">{p.description}</p>}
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
      <div className="flex justify-between gap-4 pt-4 text-sm sm:justify-end">
        <span>{list.length} dari {products.length} produk</span>
        <button onClick={() => setGuide(true)} className="underline">Panduan ukuran</button>
      </div>

      <div className="space-y-4 border-b border-silver py-6">
        <div className="flex flex-col gap-4">
          <nav aria-label="Kategori" className={strip}>
            {[{ slug: "", name: "Semua" }, ...CATEGORIES].map((c) => (
              <Link key={c.slug} scroll={false} href={c.slug ? `/shop?c=${c.slug}` : "/shop"} className={`${pill(c.slug === category)} shrink-0`}>{c.name}</Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk" aria-label="Cari produk" className="flex-1 rounded-lg border border-silver px-4 py-3 text-sm" />
            <SortMenu value={sort} onChange={setSort} />
          </div>
        </div>
        <div role="group" aria-label="Ukuran" className={`${strip} items-center sm:justify-end`}>
          <span className="text-sm text-steel">Ukuran:</span>
          {["", "S", "M", "L", "XL"].map((s) => <button key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={`${pill(size === s)} shrink-0`}>{s || "Semua"}</button>)}
        </div>
      </div>

      {error && <p className="mt-12">Produk gagal dimuat. Pastikan backend berjalan, lalu muat ulang.</p>}
      {!error && !list.length && (
        <p className="mt-12">Tidak ada produk yang cocok. <button onClick={reset} className="underline">Hapus filter</button></p>
      )}
      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 sm:gap-x-7 sm:gap-y-11 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.id}>
            <button onClick={() => setView(p)} aria-label={`Lihat cepat ${p.name}`} className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-silver">
              <Photo p={p} />
              {p.stock <= 5 && <span className="absolute left-2 top-2 rounded-full bg-charcoal px-2 py-0.5 text-[10px] text-offwhite sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs">{p.stock ? `Sisa ${p.stock}` : "Habis"}</span>}
              <span className="absolute inset-x-3 bottom-3 hidden justify-between bg-offwhite/95 px-3 py-2 text-xs font-bold opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex">
                <span>{p.sizes?.join(" · ")}</span><span className="ml-auto">Lihat cepat</span>
              </span>
            </button>
            <div className="mt-2 sm:mt-3">
              <h2 className="text-sm text-slate sm:text-base">{p.name}</h2>
              <p className="text-sm font-extrabold sm:text-base">{rupiah(p.price)}</p>
              {p.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-steel sm:mt-1.5 sm:text-sm">{p.description}</p>}
            </div>
          </li>
        ))}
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