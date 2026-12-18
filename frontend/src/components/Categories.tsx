"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePin } from "@/lib/usePin";
import { CATEGORIES } from "@/lib/shop";

type Row = { slug: string; image_url: string | null };

const cats = [
  ["T-Shirt", "bg-offwhite text-charcoal"],
  ["Hoodie", "bg-cool text-charcoal"],
  ["Jacket", "bg-steel text-offwhite"],
  ["Pants", "bg-slate text-offwhite"],
  ["Accessories", "bg-charcoal text-offwhite"],
];

const toMap = (rows: Row[]) =>
  Object.fromEntries(rows.map((r) => [r.slug, r.image_url])) as Record<string, string | null>;

// images: boleh berupa objek { tshirt: "https://…" } atau array [{ slug, image_url }]
export default function Categories({ images: initial }: { images?: Record<string, string | null> | Row[] }) {
  const ref = usePin<HTMLElement>();
  const [images, setImages] = useState<Record<string, string | null>>(
    initial ? (Array.isArray(initial) ? toMap(initial) : initial) : {}
  );

  useEffect(() => {
    if (initial) return;
    let alive = true;
    fetch("/api/categories", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => { if (alive && Array.isArray(d)) setImages(toMap(d)); })
      .catch(() => {});
    return () => { alive = false; };
  }, [initial]);

  return (
    <section ref={ref} className="pin h-[320vh] bg-silver">
      <div className="stick sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="hscroll flex w-max items-center gap-6 px-6 md:px-12" style={{ transform: "translateX(calc(var(--p) * (100vw - 100%)))" }}>
          <div className="w-72 shrink-0 md:w-96">
            <span className="block h-px w-10 bg-charcoal" />
            <h2 className="mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">Shop by<br />Category</h2>
            <p className="mt-4 text-slate">Gulir untuk menjelajah →</p>
          </div>
          {cats.map(([name, c], i) => {
            const src = images[CATEGORIES[i].slug];
            return (
              <Link key={name} href={`/shop?c=${CATEGORIES[i].slug}`}
                className={`group relative flex h-[55vh] w-64 shrink-0 flex-col justify-between overflow-hidden p-6 md:w-80 ${src ? "bg-charcoal text-offwhite" : c}`}>
                {src && (
                  <>
                    <Image src={src} alt="" aria-hidden fill sizes="(min-width: 768px) 320px, 256px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/10 to-charcoal/30" />
                  </>
                )}
                <span className="relative text-sm opacity-70">0{i + 1}</span>
                <span className="relative text-3xl font-bold">
                  {name} <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
                </span>
              </Link>
            );
          })}
        </div>
        <div className="absolute bottom-8 left-6 right-6 h-px bg-steel/40 md:left-12 md:right-12">
          <div className="h-full origin-left bg-charcoal" style={{ transform: "scaleX(var(--p))" }} />
        </div>
      </div>
    </section>
  );
}