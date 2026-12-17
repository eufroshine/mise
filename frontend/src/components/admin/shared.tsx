export type Item = { id: number; product_id: number; name: string; price: number; qty: number; size?: string | null; color?: string | null };
export type Order = { id: number; code: string; name: string; email: string; address: string; total: number; status: string; created_at: string; items: Item[] };
export type Customer = { id: number; name: string; email: string; created_at: string; orders_count: number; spend: number | string };

export const LOW = 5; // stok menipis, sama dengan label "Sisa" di toko

const STATUS: Record<string, [string, string]> = {
  pending: ["Menunggu bayar", "b-mute"],
  paid: ["Dibayar", "b-solid"],
  review: ["Perlu dicek", "b-dark"],
  expired: ["Kedaluwarsa", "b-line"],
  failed: ["Gagal", "b-line"],
};

export function Badge({ status }: { status: string }) {
  const [text, cls] = STATUS[status] ?? [status, "b-mute"];
  return <span className={`badge ${cls}`}>{text}</span>;
}

export const dateId = (s: string) => new Date(s).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });