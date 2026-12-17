"use client";
import { useState } from "react";
import { CATEGORIES, rupiah, type Product } from "@/lib/shop";
import { Badge, LOW, dateId, type Order } from "./shared";

const DAY = 864e5;
const PERIODS = [7, 30, 90];
const sum = (o: Order[]) => o.reduce((n, x) => n + Number(x.total), 0);
const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}jt` : `${Math.round(n / 1e3)}rb`);
const delta = (a: number, b: number) => (b ? `${a >= b ? "+" : ""}${(((a - b) / b) * 100).toFixed(1)}%` : "");

export default function Overview({ orders, products, onOpen }: { orders: Order[]; products: Product[]; onOpen: (o: Order) => void }) {
  const [days, setDays] = useState(30);
  const [now] = useState(() => Date.now());

  const paid = orders.filter((o) => o.status === "paid");
  const within = (o: Order, from: number, to: number) => { const t = +new Date(o.created_at); return t >= from && t < to; };
  const cur = paid.filter((o) => within(o, now - days * DAY, now + 1));
  const prev = paid.filter((o) => within(o, now - 2 * days * DAY, now - days * DAY));
  const rev = sum(cur);

  const size = days > 30 ? 7 : 1;
  const n = Math.ceil(days / size);
  const bars = Array.from({ length: n }, (_, i) => ({
    label: new Date(now - (n - 1 - i) * size * DAY).toLocaleDateString("id-ID", { day: "2-digit", month: "short" }), rev: 0, ord: 0,
  }));
  for (const o of cur) {
    const i = n - 1 - Math.floor((now - +new Date(o.created_at)) / DAY / size);
    if (bars[i]) { bars[i].rev += Number(o.total); bars[i].ord++; }
  }
  const max = Math.max(...bars.map((b) => b.rev), 1) * 1.1;

  const catOf = new Map(products.map((p) => [p.id, p.category]));
  const byCat: Record<string, number> = {};
  for (const o of cur) for (const i of o.items) { const k = catOf.get(i.product_id) ?? "other"; byCat[k] = (byCat[k] ?? 0) + i.price * i.qty; }
  const cats = [...CATEGORIES.map((c) => ({ name: c.name, v: byCat[c.slug] ?? 0 })), { name: "Lainnya", v: byCat.other ?? 0 }]
    .filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const total = cats.reduce((s, c) => s + c.v, 0) || 1;

  const units = products.reduce((s, p) => s + p.stock, 0);
  const low = products.filter((p) => p.stock <= LOW).length;
  const kpis = [
    ["Total Pendapatan", rupiah(rev), delta(rev, sum(prev)), "vs periode sebelumnya"],
    ["Pesanan Dibayar", String(cur.length), delta(cur.length, prev.length), "vs periode sebelumnya"],
    ["Rata-rata Pesanan", rupiah(cur.length ? Math.round(rev / cur.length) : 0), "", `${days} hari terakhir`],
    ["Stok Tersedia", `${units} pcs`, `${low} menipis`, `${products.length} produk`],
  ];

  return (
    <>
      <div className="bar">
        <span className="eyebrow">Ringkasan performa</span>
        <div className="pills">
          {PERIODS.map((d) => <button key={d} className={`pill ${d === days ? "on" : ""}`} onClick={() => setDays(d)}>{d} Hari</button>)}
        </div>
      </div>

      <div className="kpis">
        {kpis.map(([t, v, d, note]) => (
          <div className="kpi" key={t}>
            <span>{t}</span>
            <b className="num">{v}</b>
            <i>{d && <em className="delta num">{d}</em>}{note}</i>
          </div>
        ))}
      </div>

      <div className="grid2">
        <div className="panel">
          <h2>Pendapatan per {size === 7 ? "minggu" : "hari"}</h2>
          <p>Dari pesanan berstatus Dibayar. Arahkan kursor ke batang untuk rincian.</p>
          <svg viewBox="0 0 680 245" className="mt-4 w-full">
            {[0, 1, 2, 3, 4].map((i) => {
              const y = 20 + i * 47.75;
              return (
                <g key={i}>
                  <line x1="56" x2="656" y1={y} y2={y} stroke="#d5d5d8" />
                  <text x="48" y={y + 4} textAnchor="end" fontSize="10" fill="#737c8d">{short(max * (1 - i / 4))}</text>
                </g>
              );
            })}
            {bars.map((b, i) => {
              const w = 600 / n;
              const h = (b.rev / max) * 191;
              return (
                <g key={i}>
                  <rect x={56 + w * i + w * 0.2} y={211 - h} width={w * 0.6} height={h} fill="#20232c">
                    <title>{`${b.label}: ${rupiah(b.rev)}, ${b.ord} pesanan`}</title>
                  </rect>
                  {(n <= 14 || i % 5 === 0) && <text x={56 + w * i + w / 2} y="232" textAnchor="middle" fontSize="10" fill="#454b59">{b.label}</text>}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="panel">
          <h2>Penjualan per Kategori</h2>
          <p>Porsi pendapatan {days} hari terakhir</p>
          {cats.map((c) => (
            <div className="cat" key={c.name}>
              <div><b>{c.name}</b><em className="num">{rupiah(c.v)} ({Math.round((c.v / total) * 100)}%)</em></div>
              <u><i style={{ width: `${(c.v / total) * 100}%` }} /></u>
            </div>
          ))}
          {!cats.length && <p className="mt-4">Belum ada penjualan pada periode ini.</p>}
        </div>
      </div>

      <div className="tcard">
        <header><div><h2>Pesanan Terbaru</h2><p>Klik baris untuk melihat invoice</p></div></header>
        <div className="scroll">
          <table>
            <thead><tr><th>Kode</th><th>Pelanggan</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="click" onClick={() => onOpen(o)}>
                  <td className="num font-bold">{o.code.slice(0, 14)}…</td>
                  <td><b>{o.name}</b><div className="sub">{o.email}</div></td>
                  <td className="num font-bold">{rupiah(o.total)}</td>
                  <td><Badge status={o.status} /></td>
                  <td className="sub num">{dateId(o.created_at)}</td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan={5} className="sub">Belum ada pesanan.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}