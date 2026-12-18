"use client";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { rupiah, type Product } from "@/lib/shop";
import { useCart } from "@/stores/cart";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });
const SIZE_GUIDE = [["S", 56, 69, 52], ["M", 58, 71, 54], ["L", 60, 73, 56], ["XL", 62, 75, 58]];
const wrap = "mx-auto max-w-7xl px-6";

function Photo({ p, src }: { p: Product; src?: string | null }) {
  return src ? (
    <Image src={src} alt={p.name} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-contain" />
  ) : (
    <span className="ph absolute inset-0 flex items-center justify-center text-7xl font-extrabold text-offwhite">{p.name[0]}</span>
  );
}

export default function ProductDetail({ p, all = [] }: { p: Product; all?: Product[] }) {
  const { add, setOpen } = useCart();
  const sizes = p.sizes ?? [];
  const colors = p.colors ?? [];
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : undefined);
  const [color, setColor] = useState(colors[0]?.name);
  const pics = p.images ?? [];
  const forColor = pics.filter((i) => i.color_name === color);
  const general = pics.filter((i) => !i.color_name);
  const chosen = forColor.length ? forColor : general.length ? general : pics;
  const images = chosen.length ? chosen.map((i) => i.url) : [p.image_url];
  const [qty, setQty] = useState(1);
  const [modal, setModal] = useState<"zoom" | "guide" | null>(null);
  const [bar, setBar] = useState(false);
  const [copied, setCopied] = useState(false);
  const cta = useRef<HTMLDivElement>(null);
  const ready = p.stock > 0 && (!sizes.length || !!size);
  const label = !p.stock ? "Stok habis" : !ready ? "Pilih ukuran" : "Tambah ke keranjang";

  const at = all.findIndex((x) => x.id === p.id);
  const near = (d: number) => all[(at + d + all.length) % all.length];
  const related = all.filter((x) => x.id !== p.id).slice(0, 4);
  const specs = [["Berat", p.gsm ? `${p.gsm} GSM` : null], ["Bahan", p.material], ["Potongan", p.fit]].map(([k, v]) => [k, v || "—"]);;
  const info = [["Detail produk", p.description || "Deskripsi belum diisi."], ["Perawatan", p.care], ["Pengembalian", "Barang yang belum dipakai dapat ditukar atau dikembalikan dalam 14 hari."]].filter((s) => s[1]);

  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!modal) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setModal(null);
    addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [modal]);

  function submit() {
    add(p, { size, color, qty });
    setOpen(true);
  }

  const eyebrow = "flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C5C60] before:h-px before:w-6 before:bg-[#1D1D1F]";
  const row = sizes.length && !/pants|accessor/i.test(p.category ?? "") ? SIZE_GUIDE.find((r) => r[0] === size) : undefined;
  const square = "flex h-8 w-8 items-center justify-center bg-white hover:bg-[#1D1D1F] hover:text-white";

  return (
    <main className={`${font.className} bg-[#E8E8E8] text-[#1D1D1F]`}>
      <div className="border-y border-[#C9C9C9]">
        <div className={`${wrap} flex items-center justify-between gap-3 py-2 text-xs text-[#5C5C60]`}>
          <nav aria-label="Breadcrumb" className="truncate">
            <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / {p.category && <>{p.category} / </>}<span className="font-semibold text-[#1D1D1F]">{p.name}</span>
          </nav>
          {at >= 0 && all.length > 1 && (
            <div className="flex shrink-0 items-center gap-3 font-bold">
              <span>{at + 1} / {all.length}</span>
              <span className="flex divide-x divide-[#C9C9C9] border border-[#C9C9C9]">
                <Link href={`/shop/${near(-1).id}`} aria-label="Produk sebelumnya" className={square}>←</Link>
                <Link href={`/shop/${near(1).id}`} aria-label="Produk berikutnya" className={square}>→</Link>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={`${wrap} grid items-start gap-8 py-5 lg:grid-cols-12 lg:gap-12`}>
        {/* tinggi mengikuti layar, object-contain: foto selalu terlihat utuh */}
        <div className="flex h-[70dvh] flex-col-reverse gap-3 md:flex-row lg:sticky lg:top-20 lg:col-span-7 lg:h-[calc(100dvh-9.5rem)] lg:min-h-96">
          <div className="flex shrink-0 gap-2.5 md:w-20 md:flex-col">
            {images.map((src, i) => (
              <button key={i} onClick={() => setImg(i)} aria-label={`Foto ${i + 1}`} className={`relative aspect-square w-20 overflow-hidden rounded-sm bg-[#D8D8D8] ${i === img ? "border-2 border-[#1D1D1F]" : "border border-[#C9C9C9]"}`}>
                <Photo p={p} src={src} />
              </button>
            ))}
          </div>
          <button onClick={() => setModal("zoom")} aria-label="Perbesar foto" className="relative min-h-0 flex-1 cursor-zoom-in overflow-hidden rounded-sm border border-[#C9C9C9] bg-[#D8D8D8]">
            <Photo p={p} src={images[img]} />
            {p.stock <= 5 && <span className="absolute left-4 top-4 rounded-full bg-[#1D1D1F] px-3 py-1 text-[11px] font-bold uppercase text-white">{p.stock ? `Sisa ${p.stock}` : "Habis"}</span>}
          </button>
        </div>

        <div className="lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C60]">{p.category ?? "mise"}</p>
          <h1 className="mt-2 text-[clamp(1.85rem,3vw,2.5rem)] font-extrabold leading-[1.06] tracking-[-0.035em]">{p.name}</h1>
          <p className="mt-3 flex items-baseline gap-3">
            <span className="text-[22px] font-extrabold">{rupiah(p.price)}</span>
            {!!p.compare_at_price && <del className="text-[#6E6E73]">{rupiah(p.compare_at_price)}</del>}
          </p>
          {p.description && <p className="mt-3 text-sm leading-relaxed text-[#5C5C60]">{p.description}</p>}

          <div className="mt-5 border-t border-[#C9C9C9] pt-5">
            <p className="text-xs font-bold uppercase tracking-wide">Warna — <span className="font-medium normal-case text-[#5C5C60]">{color ?? "belum ada data"}</span></p>
            <div className="mt-3 flex flex-wrap gap-3">
              {colors.map((c) => (
                <button key={c.name} aria-label={c.name} aria-pressed={color === c.name} onClick={() => { setColor(c.name); setImg(0); }}
                  className={`h-8 w-8 rounded-full border border-black/20 ${color === c.name ? "outline outline-2 outline-offset-2 outline-[#1D1D1F]" : ""}`} style={{ background: c.hex }} />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs">
              <p className="font-bold uppercase tracking-wide">Ukuran — <span className="font-medium normal-case text-[#5C5C60]">{size ?? (sizes.length ? "pilih ukuran" : "belum ada data")}</span></p>
              <button onClick={() => setModal("guide")} className="font-semibold underline underline-offset-4">Panduan ukuran</button>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {sizes.map((s) => (
                <button key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={`h-11 rounded-sm border text-xs font-bold ${size === s ? "border-[#1D1D1F] bg-[#1D1D1F] text-white" : "border-[#C9C9C9] bg-white hover:border-[#1D1D1F]"}`}>{s}</button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
              <span className="text-[#5C5C60]">{row ? `Dada ${row[1]} cm · Panjang ${row[2]} cm · Bahu ${row[3]} cm` : ""}</span>
              <span className="font-semibold">● {!p.stock ? "Stok habis" : p.stock <= 5 ? `Sisa ${p.stock}` : "Stok tersedia"}</span>
            </div>
          </div>

          <div ref={cta} className="mt-5 flex gap-2.5">
            <div className="flex items-center rounded-sm border border-[#C9C9C9] bg-white">
              <button aria-label="Kurangi" className="h-12 w-10" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span className="w-8 text-center text-sm font-bold">{qty}</span>
              <button aria-label="Tambah" className="h-12 w-10" onClick={() => setQty(Math.max(1, Math.min(p.stock, qty + 1)))}>+</button>
            </div>
            <button disabled={!ready} onClick={submit} className="flex-1 rounded-sm bg-[#1D1D1F] px-3 text-[13px] font-bold text-white hover:bg-black disabled:opacity-45">
              {ready ? `${label} — ${rupiah(p.price * qty)}` : label}
            </button>
            <button aria-label="Salin link produk" title="Salin link" onClick={() => navigator.clipboard?.writeText(location.href).then(() => setCopied(true))} className="w-12 rounded-sm border border-[#C9C9C9] bg-white">
              {copied ? "✓" : "🔗"}
            </button>
          </div>

          <div className="mt-5 rounded-sm border border-[#C9C9C9] bg-white p-4 text-xs text-[#5C5C60]">
            ✦ <strong className="text-[#1D1D1F]">Tukar ukuran dalam 14 hari</strong> untuk barang yang belum dipakai.
          </div>

          <div className="mt-6 divide-y divide-[#C9C9C9] border-y border-[#C9C9C9]">
            {info.map(([t, body], i) => (
              <details key={t} open={i === 0} className="group py-4">
                <summary className="flex cursor-pointer list-none justify-between text-xs font-bold uppercase tracking-wide">{t}<span className="text-lg leading-none group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-[13px] leading-relaxed text-[#5C5C60]">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section className="border-y border-[#C9C9C9] bg-white py-16">
        <div className={wrap}>
          <p className={eyebrow}>Spesifikasi &amp; bahan</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight">Dibuat untuk tahan lama.</h2>
          <dl className="mt-8 grid grid-cols-1 border-l border-t border-[#C9C9C9] sm:grid-cols-3">
            {specs.map(([k, v]) => (
              <div key={k as string} className="border-b border-r border-[#C9C9C9] bg-[#F6F6F6] p-6">
                <dt className="text-[11px] font-bold uppercase tracking-widest text-[#6E6E73]">{k}</dt>
                <dd className="mt-2 text-xl font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {!!related.length && (
        <section className={`${wrap} py-16`}>
          <div className="flex items-end justify-between">
            <div>
              <p className={eyebrow}>Lengkapi gayamu</p>
              <h2 className="mt-3 text-4xl font-extrabold tracking-tight">Kamu mungkin suka.</h2>
            </div>
            <Link href="/shop" className="text-xs font-bold">Lihat semua →</Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={`/shop/${r.id}`} className="group">
                  <span className="relative block aspect-square overflow-hidden rounded-sm border border-[#C9C9C9] bg-[#D8D8D8]"><Photo p={r} src={r.image_url} /></span>
                  <span className="mt-3 block truncate text-sm font-bold">{r.name}</span>
                  <span className="text-sm font-extrabold">{rupiah(r.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* portal: transisi halaman membuat "fixed" tidak menempel ke layar */}
      {bar && createPortal(
        <div className={`${font.className} page-fade fixed inset-x-0 bottom-0 z-40 border-t border-cool bg-offwhite`}>
          <div className={`${wrap} flex items-center justify-between gap-4 py-3`}>
            <p className="truncate text-sm font-bold">{p.name}<span className="block font-normal text-slate">{[color, size].filter(Boolean).join(" · ")}</span></p>
            <button disabled={!ready} onClick={submit} className="shrink-0 rounded-sm bg-charcoal px-5 py-3 text-sm font-bold text-offwhite disabled:opacity-40">{label}</button>
          </div>
        </div>,
        document.body,
      )}

      {modal && createPortal(
        <div data-lenis-prevent onClick={() => setModal(null)} className="page-fade fixed inset-0 z-[55] flex items-center justify-center bg-charcoal/70 p-4">
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-xl overflow-y-auto bg-offwhite p-5">
            <button onClick={() => setModal(null)} className="mb-3 ml-auto block" aria-label="Tutup">✕</button>
            {modal === "zoom" ? (
              <div className="relative aspect-square bg-silver"><Photo p={p} src={images[img]} /></div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead><tr>{["Ukuran", "Lebar dada", "Panjang", "Bahu"].map((h) => <th key={h} className="py-2">{h} </th>)}</tr></thead>
                <tbody>{SIZE_GUIDE.map((r) => <tr key={r[0]} className="border-t border-cool">{r.map((v, i) => <td key={i} className="py-2">{v}{i ? " cm" : ""}</td>)}</tr>)}</tbody>
              </table>
            )}
          </div>
        </div>,
        document.body,
      )}
    </main>
  );
}