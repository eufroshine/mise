import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/shop";

export type CartItem = Product & { qty: number; size?: string; color?: string; key: string };
type Cart = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (p: Product, o?: { size?: string; color?: string; qty?: number }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
};

// satu baris keranjang = produk + ukuran + warna
export const useCart = create<Cart>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (p, { size, color, qty = 1 } = {}) =>
        set((s) => {
          const key = `${p.id}|${size ?? ""}|${color ?? ""}`;
          const old = s.items.find((i) => i.key === key);
          if (!old) return { items: [...s.items, { ...p, size, color, key, qty: Math.min(qty, p.stock) }] };
          return { items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, p.stock) } : i)) };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items: s.items.flatMap((i) => (i.key !== key ? [i] : qty < 1 ? [] : [{ ...i, qty: Math.min(qty, i.stock) }])),
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
    }),
    { name: "cart-v2", partialize: (s) => ({ items: s.items }) },
  ),
);