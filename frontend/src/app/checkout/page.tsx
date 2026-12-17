"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { rupiah } from "@/lib/shop";
import { useCart } from "@/stores/cart";

export default function Checkout() {
  const { items, remove } = useCart();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [me, setMe] = useState<{ name: string; email: string } | null>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    fetch("/account-api/me").then((r) => (r.ok ? r.json() : null)).then(setMe).catch(() => {});
  }, []);
  if (!ready) return null;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/account-api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, items: items.map(({ id, qty, size, color }) => ({ id, qty, size, color })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      window.location.href = data.redirect_url;
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Checkout gagal. Coba lagi.");
      setBusy(false);
    }
  }

  const total = items.reduce((n, i) => n + i.price * i.qty, 0);
  const field = "w-full rounded border p-2";

  return (
    <main className="mx-auto max-w-md p-6">
      <Link href="/" className="underline">Kembali belanja</Link>
      <h1 className="mt-4 text-2xl font-bold">Keranjang</h1>
      {!items.length && <p className="mt-4">Keranjang masih kosong.</p>}
      {items.map((i) => (
        <p key={i.key} className="flex justify-between py-2">
          <span>{i.name} × {i.qty}{i.size || i.color ? ` (${[i.size, i.color].filter(Boolean).join(", ")})` : ""}</span>
          <button onClick={() => remove(i.key)} className="underline">Hapus</button>
        </p>
      ))}
      <p className="font-medium">Total {rupiah(total)}</p>
      <form key={me?.email ?? "tamu"} onSubmit={submit} className="mt-6 space-y-3">
        <input name="name" defaultValue={me?.name} required placeholder="Nama" aria-label="Nama" className={field} />
        <input name="email" type="email" defaultValue={me?.email} required placeholder="Email" aria-label="Email" className={field} />
        <textarea name="address" required placeholder="Alamat" aria-label="Alamat" className={field} />
        {error && <p role="alert">{error}</p>}
        <button disabled={busy || !items.length} className="w-full rounded border p-3 font-medium disabled:opacity-40">
          {busy ? "Memproses…" : "Bayar"}
        </button>
      </form>
    </main>
  );
}