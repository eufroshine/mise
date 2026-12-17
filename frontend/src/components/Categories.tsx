"use client";
import Link from "next/link";
import { usePin } from "@/lib/usePin";
import { CATEGORIES } from "@/lib/shop";

const cats = [
  ["T-Shirt", "bg-offwhite text-charcoal"],
  ["Hoodie", "bg-cool text-charcoal"],
  ["Jacket", "bg-steel text-offwhite"],
  ["Pants", "bg-slate text-offwhite"],
  ["Accessories", "bg-charcoal text-offwhite"],
];

export default function Categories() {
  const ref = usePin<HTMLElement>();
  return (
    <section ref={ref} className="pin h-[320vh] bg-silver">
      <div className="stick sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="hscroll flex w-max items-center gap-6 px-6 md:px-12" style={{ transform: "translateX(calc(var(--p) * (100vw - 100%)))" }}>
          <div className="w-72 shrink-0 md:w-96">
            <span className="block h-px w-10 bg-charcoal" />
            <h2 className="mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">Shop by<br />Category</h2>
            <p className="mt-4 text-slate">Gulir untuk menjelajah →</p>
          </div>
          {cats.map(([name, c], i) => (
            <Link key={name} href={`/shop?c=${CATEGORIES[i].slug}`} className={`group flex h-[55vh] w-64 shrink-0 flex-col justify-between p-6 md:w-80 ${c}`}>
              <span className="text-sm opacity-70">0{i + 1}</span>
              <span className="text-3xl font-bold">
                {name} <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="absolute bottom-8 left-6 right-6 h-px bg-steel/40 md:left-12 md:right-12">
          <div className="h-full origin-left bg-charcoal" style={{ transform: "scaleX(var(--p))" }} />
        </div>
      </div>
    </section>
  );
}