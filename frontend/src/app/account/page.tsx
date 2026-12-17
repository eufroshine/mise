"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { rupiah } from "@/lib/shop";

type Order = {
  id: number; code: string; address: string; total: number; status: string; created_at: string;
  items: { id: number; name: string; price: number; qty: number; size?: string | null; color?: string | null }[];
};

const STATUS: Record<string, string> = {
  pending: "Menunggu pembayaran", paid: "Dibayar", expired: "Kedaluwarsa", failed: "Gagal", review: "Sedang dicek",
};

export default function Account() {
  const [me, setMe] = useState<{ name: string; email: string }>();
  const [orders, setOrders] = useState<Order[]>();
  const [out, setOut] = useState(false);

  useEffect(() => {
    Promise.all([fetch("/account-api/me"), fetch("/account-api/me/orders")])
      .then(async ([a, b]) => {
        if (a.status === 401) return window.location.replace("/login");
        setMe(await a.json());
        setOrders(b.ok ? await b.json() : []);
      })
      .catch(() => setOrders([]));
  }, []);

  async function logout() {
    setOut(true);
    try {
      await fetch("/account-api/logout", { method: "POST" });
    } catch {}
    window.location.replace("/");
  }

  const spent = (orders ?? []).filter((o) => o.status === "paid").reduce((n, o) => n + Number(o.total), 0);
  const initials = me?.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <span className="block h-px w-10 bg-charcoal" />
      <h1 className="mt-6 text-5xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">Akun Saya</h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[320px_1fr]">
        <aside className="self-start border border-silver bg-white p-6">
          <div className="flex h-16 w-16 items-center justify-center bg-charcoal text-2xl font-extrabold text-offwhite">{initials ?? "…"}</div>
          <p className="mt-4 text-xl font-bold">{me?.name ?? "Memuat…"}</p>
          <p className="break-all text-slate">{me?.email}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-silver pt-6 text-sm">
            <div><dt className="text-steel">Pesanan</dt><dd className="mt-1 text-2xl font-extrabold">{orders?.length ?? 0}</dd></div>
            <div><dt className="text-steel">Total belanja</dt><dd className="mt-1 text-lg font-extrabold">{rupiah(spent)}</dd></div>
          </dl>
          <button onClick={logout} disabled={out} className="mt-6 w-full border border-charcoal py-3 font-semibold transition hover:bg-charcoal hover:text-offwhite disabled:opacity-50">
            {out ? "Keluar…" : "Keluar"}
          </button>
        </aside>

        <section>
          <h2 className="border-b border-silver pb-3 text-xl font-bold">Riwayat pesanan</h2>
          {!orders && <p className="mt-6">Memuat…</p>}
          {orders && !orders.length && (
            <p className="mt-6 text-slate">Belum ada pesanan. <Link href="/shop" className="underline">Mulai belanja</Link></p>
          )}
          <ul className="mt-6 space-y-3">
            {orders?.map((o) => (
              <li key={o.id}>
                <details className="border border-silver bg-white">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <p className="font-mono text-xs text-steel">{o.code}</p>
                      <p className="mt-1 text-sm text-slate">{new Date(o.created_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{rupiah(o.total)}</p>
                      <p className="text-sm">{STATUS[o.status] ?? o.status}</p>
                    </div>
                  </summary>
                  <div className="border-t border-silver p-5 text-sm">
                    {o.items.map((i) => (
                      <p key={i.id} className="flex justify-between py-1">
                        <span>{i.name} × {i.qty}{i.size || i.color ? ` (${[i.size, i.color].filter(Boolean).join(", ")})` : ""}</span><span>{rupiah(i.price * i.qty)}</span>
                      </p>
                    ))}
                    <p className="mt-4 text-steel">Dikirim ke</p>
                    <p>{o.address}</p>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}