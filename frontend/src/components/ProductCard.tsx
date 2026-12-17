"use client";
import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { rupiah, type Product } from "@/lib/shop";

// onOpen: dipakai di halaman Shop untuk membuka popup detail cepat.
// Tanpa onOpen (mis. di beranda), gambar langsung menuju halaman detail.
export default function ProductCard({ p, i = 0, onOpen }: { p: Product; i?: number; onOpen?: (p: Product) => void }) {
  const cls = "group relative block aspect-[4/5] w-full overflow-hidden bg-silver text-left";
  const media = (
    <>
      {p.image_url ? (
        <Image src={p.image_url} alt={p.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <>
          <div className="ph absolute inset-0" />
          <span className="absolute bottom-2 left-4 text-8xl font-extrabold text-offwhite/70">{p.name[0]}</span>
        </>
      )}
      {p.stock <= 5 && (
        <span className="absolute left-3 top-3 bg-charcoal px-2 py-1 text-xs text-offwhite">{p.stock ? `Sisa ${p.stock}` : "Habis"}</span>
      )}
    </>
  );

  return (
    <Reveal delay={(i % 3) * 90}>
      {onOpen ? (
        <button type="button" onClick={() => onOpen(p)} aria-label={`Lihat ${p.name}`} className={cls}>{media}</button>
      ) : (
        <Link href={`/shop/${p.id}`} className={cls}>{media}</Link>
      )}
      <div className="mt-3">
        <h3 className="font-semibold">{p.name}</h3>
        <p className="text-slate">{rupiah(p.price)}</p>
        {p.description && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-steel">{p.description}</p>}
        {!!p.colors?.length && (
          <div className="mt-2.5 flex gap-1.5">
            {p.colors.map((c) => <span key={c.name} title={c.name} className="h-3.5 w-3.5 border border-silver" style={{ background: c.hex }} />)}
          </div>
        )}
      </div>
    </Reveal>
  );
}