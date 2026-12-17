import ShopCatalog from "@/components/ShopCatalog";
import { CATEGORIES, type Product } from "@/lib/shop";

export const metadata = { title: "Shop | mise" };

export default async function Shop({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const category = CATEGORIES.find((x) => x.slug === c)?.slug ?? "";

  let products: Product[] = [];
  let error = false;
  try {
    const res = await fetch(`${process.env.API_URL}/api/products${category ? `?category=${category}` : ""}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error();
    products = await res.json();
  } catch {
    error = true;
  }

  return <ShopCatalog products={products} category={category} error={error} />;
}