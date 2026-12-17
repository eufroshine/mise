"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import type { Product } from "@/lib/shop";

export default function Collection() {
  const [products, setProducts] = useState<Product[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProducts)
      .catch(() => setError(true));
  }, []);

  return (
    <section id="collection" className="mx-auto grid max-w-7xl gap-12 px-6 py-28 lg:grid-cols-[320px_1fr]">
      <div className="self-start lg:sticky lg:top-32">
        <span className="block h-px w-10 bg-charcoal" />
        <h2 className="mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight">Our<br />Collection.</h2>
        <p className="mt-6 text-slate">Kualitas premium, desain abadi, dibuat untuk keseharianmu.</p>
        <Link href="/shop" className="mt-8 inline-flex bg-charcoal px-6 py-3 text-sm font-semibold text-offwhite transition hover:bg-slate">
          View All Products →
        </Link>
      </div>
      <div>
        {error && <p>Produk gagal dimuat. Cek backend lalu muat ulang.</p>}
        {!error && !products && <p>Memuat produk…</p>}
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {products?.slice(0, 6).map((p, i) => (
            <li key={p.id}><ProductCard p={p} i={i} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}