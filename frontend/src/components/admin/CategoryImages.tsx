"use client";
import Image from "next/image";
import { useRef } from "react";
import { CATEGORIES } from "@/lib/shop";

export type CategoryImage = { slug: string; image_url: string | null };

export default function CategoryImages({ items, onUpload, onRemove }: {
  items: CategoryImage[];
  onUpload: (slug: string, file: File) => void;
  onRemove: (slug: string) => void;
}) {
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const urls = Object.fromEntries(items.map((i) => [i.slug, i.image_url]));

  return (
    <>
      <p className="sub mb-5 max-w-xl">
        Gambar tampil di kartu “Shop by Category” di beranda. Pakai foto potret (sekitar 1000 × 1400 px), JPG, PNG, atau WebP, maksimal 2 MB. Tanpa gambar, kartu memakai warna polos.
      </p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((c, i) => {
          const url = urls[c.slug];
          return (
            <div key={c.slug} className="tcard p-4">
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--soft)]">
                {url ? <Image src={url} alt={c.name} fill sizes="320px" className="object-cover" /> : <span className="sub absolute inset-0 grid place-items-center">Belum ada gambar</span>}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <b>0{i + 1} · {c.name}</b>
                <span className="whitespace-nowrap">
                  <input ref={(el) => { inputs.current[c.slug] = el; }} type="file" hidden accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onUpload(c.slug, f); }} />
                  <button className="btn alt sm" onClick={() => inputs.current[c.slug]?.click()}>{url ? "Ganti" : "Unggah"}</button>
                  {url && <>{" "}<button className="btn alt sm" onClick={() => onRemove(c.slug)}>Hapus</button></>}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}