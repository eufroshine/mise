export type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  category?: string | null;
  image_url?: string | null;
  sizes?: string[] | null;
  colors?: { name: string; hex: string; images?: string[] }[] | null;
  // belum dikirim backend; bagiannya otomatis muncul kalau sudah ada
  images?: string[] | null;
  description?: string | null;
  material?: string | null;
  weight_gsm?: number | null;
  fit?: string | null;
  care?: string | null;
  compare_at_price?: number | null;
};

// urutan harus sama dengan kartu di section Categories
export const CATEGORIES = [
  { slug: "tshirt", name: "T-Shirt" },
  { slug: "hoodie", name: "Hoodie" },
  { slug: "jacket", name: "Jacket" },
  { slug: "pants", name: "Pants" },
  { slug: "accessories", name: "Accessories" },
];

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");