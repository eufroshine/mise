import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import type { Product } from "@/lib/shop";

const get = (path: string) =>
  fetch(`${process.env.API_URL}/api/${path}`, { cache: "no-store", headers: { Accept: "application/json" } });

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await get(`products/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Produk gagal dimuat");
  const p: Product = await res.json();
  const all: Product[] = await get("products").then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return <ProductDetail key={p.id} p={p} all={all} />;
}