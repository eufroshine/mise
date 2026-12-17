"use client";
import "./admin.css";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Overview from "@/components/admin/Overview";
import VariantFields from "@/components/admin/VariantFields";
import { Badge, LOW, dateId, type Customer, type Order } from "@/components/admin/shared";
import { adminFetch, errorMessage } from "@/lib/adminApi";
import { CATEGORIES, rupiah, type Product } from "@/lib/shop";

type View = "overview" | "products" | "orders" | "customers";
const META: Record<View, [string, string]> = {
  overview: ["Overview", "Ringkasan performa toko"],
  products: ["Produk", "Katalog dan stok"],
  orders: ["Pesanan", "Pesanan dan pembayaran"],
  customers: ["Pelanggan", "Akun yang terdaftar"],
};
const TABS: [string, (s: string) => boolean][] = [
  ["Semua", () => true], ["Dibayar", (s) => s === "paid"], ["Menunggu", (s) => s === "pending"],
  ["Perlu dicek", (s) => s === "review"], ["Batal", (s) => s === "expired" || s === "failed"],
];

export default function Admin() {
  const [view, setView] = useState<View>("overview");
  const [menu, setMenu] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [tab, setTab] = useState(0);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState("");

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const load = useCallback(async () => {
    try {
      const [p, o, c] = await Promise.all([adminFetch("products"), adminFetch("orders"), adminFetch("customers")]);
      if (p.ok) setProducts(await p.json());
      if (o.ok) setOrders(await o.json());
      if (c.ok) setCustomers(await c.json());
    } catch {}
  }, []);
  useEffect(() => { load(); }, [load]);

  const go = (v: View) => { setView(v); setMenu(false); setQ(""); };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!(fd.get("image") as File)?.size) fd.delete("image");
    const path = editing === "new" ? "products" : `products/${(editing as Product).id}`;
    const res = await adminFetch(path, { method: "POST", body: fd });
    if (!res.ok) return say(await errorMessage(res));
    setEditing(null);
    say("Produk disimpan");
    load();
  }

  async function step(p: Product, d: number) {
    const fd = new FormData();
    fd.set("name", p.name); fd.set("category", p.category ?? ""); fd.set("price", String(p.price));
    fd.set("stock", String(Math.max(0, p.stock + d)));
    const res = await adminFetch(`products/${p.id}`, { method: "POST", body: fd });
    if (!res.ok) return say(await errorMessage(res));
    load();
  }

  async function remove(p: Product) {
    if (!confirm(`Hapus ${p.name}?`)) return;
    const res = await adminFetch(`products/${p.id}`, { method: "DELETE" });
    if (!res.ok) return say(await errorMessage(res));
    say("Produk dihapus");
    load();
  }

  async function logout() {
    try { await fetch("/admin-api/logout", { method: "POST" }); } catch {}
    window.location.replace("/admin/login");
  }

  const ql = q.trim().toLowerCase();
  const shownProducts = products.filter((p) => (cat === "all" || p.category === cat) && (!ql || p.name.toLowerCase().includes(ql)));
  const shownOrders = orders.filter((o) => TABS[tab][1](o.status) && (!ql || `${o.code} ${o.name} ${o.email}`.toLowerCase().includes(ql)));
  const shownCustomers = customers.filter((c) => !ql || `${c.name} ${c.email}`.toLowerCase().includes(ql));
  const counts: Partial<Record<View, number>> = { products: products.length, orders: orders.length, customers: customers.length };
  const cur = editing && editing !== "new" ? editing : null;

  return (
    <div className="adm">
      <aside className={`side ${menu ? "open" : ""}`}>
        <div className="brand"><b>mise</b><span className="tag">Admin</span></div>
        <nav className="nav">
          <small>Kelola</small>
          {(Object.keys(META) as View[]).map((v) => (
            <button key={v} className={view === v ? "on" : ""} onClick={() => go(v)}>
              <span>{META[v][0]}</span>
              {counts[v] !== undefined && <span className="count num">{counts[v]}</span>}
            </button>
          ))}
        </nav>
        <div className="sidefoot">
          <Link href="/" className="btn alt">Lihat toko ↗</Link>
          <button className="btn alt" onClick={logout}>Keluar</button>
        </div>
      </aside>
      {menu && <div className="shade" style={{ zIndex: 35 }} onClick={() => setMenu(false)} />}

      <div className="main">
        <header className="top">
          <div className="flex items-center gap-3">
            <button className="btn alt burger" aria-label="Menu" onClick={() => setMenu(true)}>☰</button>
            <div><h1>{META[view][0]}</h1><p>{META[view][1]}</p></div>
          </div>
          {view !== "overview" && <input className="search" placeholder="Cari…" aria-label="Cari" value={q} onChange={(e) => setQ(e.target.value)} />}
        </header>

        <main className="work">
          {view === "overview" && <Overview orders={orders} products={products} onOpen={setOrder} />}

          {view === "products" && (
            <>
              <div className="bar">
                <div className="pills">
                  {[["all", "Semua"], ...CATEGORIES.map((c) => [c.slug, c.name])].map(([s, n]) => (
                    <button key={s} className={`pill ${cat === s ? "on" : ""}`} onClick={() => setCat(s)}>{n}</button>
                  ))}
                </div>
                <button className="btn" onClick={() => setEditing("new")}>+ Tambah Produk</button>
              </div>
              <div className="tcard"><div className="scroll">
                <table>
                  <thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    {shownProducts.map((p) => (
                      <tr key={p.id}>
                        <td><div className="pc">
                          <div className="thumb">{p.image_url ? <Image src={p.image_url} alt={p.name} fill sizes="48px" className="object-cover" /> : p.name[0]}</div>
                          <b>{p.name}</b>
                        </div></td>
                        <td>{CATEGORIES.find((c) => c.slug === p.category)?.name ?? "-"}</td>
                        <td className="num font-bold">{rupiah(p.price)}</td>
                        <td><div className="step num"><button onClick={() => step(p, -1)} aria-label="Kurangi stok">−</button><span>{p.stock}</span><button onClick={() => step(p, 1)} aria-label="Tambah stok">+</button></div></td>
                        <td>{p.stock === 0 ? <span className="badge b-dark">Habis</span> : p.stock <= LOW ? <span className="badge b-line">Stok menipis</span> : <span className="badge b-mute">Tersedia</span>}</td>
                        <td className="whitespace-nowrap text-right">
                          <button className="btn alt sm" onClick={() => setEditing(p)}>Ubah</button>{" "}
                          <button className="btn alt sm" onClick={() => remove(p)}>Hapus</button>
                        </td>
                      </tr>
                    ))}
                    {!shownProducts.length && <tr><td colSpan={6} className="sub">Tidak ada produk.</td></tr>}
                  </tbody>
                </table>
              </div></div>
            </>
          )}

          {view === "orders" && (
            <>
              <div className="bar"><div className="pills">
                {TABS.map(([n], i) => <button key={n} className={`pill ${tab === i ? "on" : ""}`} onClick={() => setTab(i)}>{n}</button>)}
              </div></div>
              <div className="tcard"><div className="scroll">
                <table>
                  <thead><tr><th>Kode</th><th>Pelanggan</th><th>Barang</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
                  <tbody>
                    {shownOrders.map((o) => (
                      <tr key={o.id} className="click" onClick={() => setOrder(o)}>
                        <td className="num text-xs font-bold">{o.code}</td>
                        <td><b>{o.name}</b><div className="sub">{o.email}</div></td>
                        <td className="max-w-64">{o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</td>
                        <td className="num font-bold">{rupiah(o.total)}</td>
                        <td><Badge status={o.status} /></td>
                        <td className="sub num">{dateId(o.created_at)}</td>
                      </tr>
                    ))}
                    {!shownOrders.length && <tr><td colSpan={6} className="sub">Tidak ada pesanan.</td></tr>}
                  </tbody>
                </table>
              </div></div>
            </>
          )}

          {view === "customers" && (
            <div className="tcard"><div className="scroll">
              <table>
                <thead><tr><th>Pelanggan</th><th>Pesanan dibayar</th><th>Total belanja</th><th>Bergabung</th></tr></thead>
                <tbody>
                  {shownCustomers.map((c) => (
                    <tr key={c.id}>
                      <td><div className="pc"><div className="thumb" style={{ width: 34, height: 34, fontSize: 12, background: "var(--ink)" }}>{c.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}</div><div><b>{c.name}</b><div className="sub">{c.email}</div></div></div></td>
                      <td className="num font-bold">{c.orders_count}</td>
                      <td className="num font-bold">{rupiah(Number(c.spend))}</td>
                      <td className="sub num">{dateId(c.created_at)}</td>
                    </tr>
                  ))}
                  {!shownCustomers.length && <tr><td colSpan={4} className="sub">Belum ada pelanggan terdaftar.</td></tr>}
                </tbody>
              </table>
            </div></div>
          )}
        </main>
      </div>

      {order && (
        <>
          <div className="shade" onClick={() => setOrder(null)} />
          <aside className="drawer" data-lenis-prevent>
            <div className="dhead">
              <div><p className="sub">INVOICE</p><h3 className="num text-lg font-extrabold">{order.code}</h3></div>
              <button className="btn alt sm" onClick={() => setOrder(null)}>Tutup</button>
            </div>
            <div className="dbody">
              <div className="mb-5 flex items-center justify-between"><span className="sub num">{dateId(order.created_at)}</span><Badge status={order.status} /></div>
              <p className="sub mb-1 font-bold uppercase">Pelanggan dan tujuan</p>
              <p className="font-bold">{order.name}</p><p className="sub">{order.email}</p>
              <p className="mt-2 border border-[var(--line)] bg-[var(--soft)] p-3 leading-relaxed">{order.address}</p>
              <p className="sub mb-1 mt-6 font-bold uppercase">Barang</p>
              <div className="border border-[var(--line)]">
                {order.items.map((i) => (
                  <div key={i.id} className="flex justify-between border-b border-[var(--line)] p-3 last:border-0">
                    <div><b>{i.name}</b><div className="sub">Qty {i.qty}{i.size ? ` • ${i.size}` : ""}{i.color ? ` • ${i.color}` : ""}</div></div>
                    <b className="num">{rupiah(i.price * i.qty)}</b>
                  </div>
                ))}
              </div>
              <div className="num mt-5 flex justify-between border-t border-[var(--ink)] pt-4 text-base font-extrabold"><span>Total</span><span>{rupiah(order.total)}</span></div>
            </div>
          </aside>
        </>
      )}

      {editing && (
        <div className="modal">
          <div className="shade" onClick={() => setEditing(null)} />
          <form key={cur?.id ?? "new"} onSubmit={save} className="mbox" data-lenis-prevent>
            <div className="dhead">
              <h3 className="text-lg font-extrabold">{cur ? "Ubah produk" : "Produk baru"}</h3>
              <button type="button" className="btn alt sm" onClick={() => setEditing(null)}>Tutup</button>
            </div>
            <div className="dbody">
              <label className="field">Nama<input name="name" required defaultValue={cur?.name} /></label>
              <label className="field">Kategori
                <select name="category" required defaultValue={cur?.category ?? ""}>
                  <option value="" disabled>Pilih kategori</option>
                  {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="field">Harga (Rp)<input name="price" type="number" min={0} required defaultValue={cur?.price} /></label>
                <label className="field">Stok<input name="stock" type="number" min={0} required defaultValue={cur?.stock ?? 0} /></label>
              </div>
              <VariantFields key={cur?.id ?? "new"} sizes={cur?.sizes} colors={cur?.colors} />
              <label className="field">Foto produk (rasio 4:5, maks. 2 MB){cur?.image_url && " — kosongkan untuk tetap memakai foto lama"}
                <input name="image" type="file" accept="image/*" />
              </label>
              <button className="btn mt-2 w-full">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}