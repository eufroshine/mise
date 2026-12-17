"use client";
import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { rupiah, type Product } from "@/lib/shop";
import { useCart } from "@/stores/cart";

export default function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const add = useCart((s) => s.add);
  const href = `/shop/${p.id}`;
  const hasOptions = !!(p.sizes?.length || p.colors?.length);
  return (
    <Reveal delay={(i % 3) * 90}>
      <Link href={href} className="group relative block aspect-[4/5] overflow-hidden bg-silver">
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
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold"><Link href={href}>{p.name}</Link></h3>
          <p className="text-slate">{rupiah(p.price)}</p>
          {!!p.colors?.length && (
            <div className="mt-2 flex gap-1.5">
              {p.colors.map((c) => <span key={c.name} title={c.name} className="h-3.5 w-3.5 border border-silver" style={{ background: c.hex }} />)}
            </div>
          )}
        </div>
        {hasOptions ? (
          <Link href={href} className="bg-charcoal px-3 py-2 text-sm text-offwhite transition hover:bg-slate">Pilih</Link>
        ) : (
          <button disabled={!p.stock} onClick={() => add(p)} className="bg-charcoal px-3 py-2 text-sm text-offwhite transition hover:bg-slate disabled:opacity-40">Tambah</button>
        )}
      </div>
    </Reveal>
  );
}