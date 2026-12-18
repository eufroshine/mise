/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, type ChangeEvent } from "react";
import { adminFetch, errorMessage } from "@/lib/adminApi";
import { CATEGORIES } from "@/lib/shop";
import type { AdminProduct, ProdImage } from "./shared";

const PRESETS = ["XS", "S", "M", "L", "XL", "XXL"];
const CHARTS = { top: ["Lebar dada", "Panjang", "Bahu"], bottom: ["Lingkar pinggang", "Lingkar pinggul", "Panjang"] } as const;
type Color = { name: string; hex: string };
type Cell = { id?: number; sku: string; stock: string };
const key = (s: string, c: string) => `${s}|${c}`;
const num = (v: string) => (v === "" ? null : Number(v));
const row = { display: "flex", gap: 8, alignItems: "center", marginTop: 8 } as const;
const h4 = "mb-3 mt-8 border-b border-[var(--line)] pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink2)]";
const box = "w-full border border-[var(--line)] bg-[var(--soft)] px-2 text-[13px] outline-none focus:border-[var(--ink)] focus:bg-white";
const area = `${box} mt-1.5 block p-3 font-normal normal-case leading-relaxed tracking-normal`;

export default function ProductForm({ product, onSave, onChanged, onClose }: {
  product: AdminProduct | null;
  onSave: (payload: unknown) => void;
  onChanged: () => void;
  onClose: () => void;
}) {
  const vs = product?.variants ?? [];
  const [f, setF] = useState({
    name: product?.name ?? "", category: product?.category ?? "", description: product?.description ?? "",
    price: String(product?.price ?? ""), compare_at_price: String(product?.compare_at_price ?? ""),
    material: product?.material ?? "", gsm: String(product?.gsm ?? ""), fit: product?.fit ?? "", care: product?.care ?? "",
    status: product?.status ?? "draft", weight_grams: String(product?.weight_grams ?? ""),
  });
  const [sizes, setSizes] = useState<string[]>([...new Set(vs.map((v) => v.size).filter((s): s is string => !!s))]);
  const [colors, setColors] = useState<Color[]>(() => {
    const m = new Map<string, string>();
    vs.forEach((v) => v.color_name && m.set(v.color_name, v.color_hex ?? "#20232c"));
    return [...m].map(([name, hex]) => ({ name, hex }));
  });
  const [cells, setCells] = useState<Record<string, Cell>>(() =>
    Object.fromEntries(vs.map((v) => [key(v.size ?? "", v.color_name ?? ""), { id: v.id, sku: v.sku ?? "", stock: String(v.stock) }])));
  const [chartType, setChartType] = useState<"" | "top" | "bottom">(product?.size_chart?.type ?? "");
  const [chart, setChart] = useState<Record<string, string[]>>(() =>
    Object.fromEntries((product?.size_chart?.rows ?? []).map((r) => [r.size, r.values.map((v) => (v ?? "").toString())])));
  const [images, setImages] = useState<ProdImage[]>(product?.images ?? []);
  const [group, setGroup] = useState("");
  const [custom, setCustom] = useState("");
  const [note, setNote] = useState("");

  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const cl = colors.filter((c) => c.name.trim());
  const combos = (sizes.length ? sizes : [""]).flatMap((s) => (cl.length ? cl : [{ name: "", hex: "" }]).map((c) => ({ s, c })));
  const toggle = (s: string) => setSizes((a) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]));
  const addSize = () => { const v = custom.trim(); if (v && !sizes.includes(v)) setSizes([...sizes, v]); setCustom(""); };
  const patchColor = (i: number, p: Partial<Color>) => setColors((a) => a.map((c, j) => (j === i ? { ...c, ...p } : c)));
  const setCell = (k: string, p: Partial<Cell>) =>
  setCells((a) => ({ ...a, [k]: { ...(a[k] ?? { sku: "", stock: "" }), ...p } }));

  const payload = () => ({
    name: f.name, category: f.category, description: f.description, price: num(f.price), compare_at_price: num(f.compare_at_price),
    material: f.material || null, gsm: num(f.gsm), fit: f.fit || null, care: f.care || null, status: f.status, weight_grams: num(f.weight_grams),
    size_chart: chartType ? { type: chartType, rows: sizes.map((s) => ({ size: s, values: [0, 1, 2].map((i) => num(chart[s]?.[i] ?? "")) })) } : null,
    variants: combos.map(({ s, c }) => {
      const cell = cells[key(s, c.name)];
      return { id: cell?.id, size: s || null, color_name: c.name || null, color_hex: c.name ? c.hex : null, sku: cell?.sku || null, stock: Number(cell?.stock || 0) };
    }),
  });

  // ---- foto (langsung tersimpan, tidak menunggu tombol Simpan)
  const sorted = [...images].sort((a, b) => a.position - b.position);
  const shown = sorted.filter((i) => (i.color_name ?? "") === group);
  const saved = [...new Set((product?.variants ?? []).map((v) => v.color_name).filter((c): c is string => !!c))];
  async function api(path: string, init: RequestInit) {
    setNote("");
    const res = await adminFetch(path, init);
    if (!res.ok) return setNote(await errorMessage(res));
    setImages(await res.json());
    onChanged();
  }
  const order = (ids: number[], main?: number) =>
    api(`products/${product!.id}/images/order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: ids, main }) });
  function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const fd = new FormData();
    fd.set("image", file);
    if (group) fd.set("color", group);
    api(`products/${product!.id}/images`, { method: "POST", body: fd });
  }
  function move(id: number, d: -1 | 1) {
    const ids = sorted.map((i) => i.id);
    const grp = shown.map((i) => i.id);
    const j = grp.indexOf(id) + d;
    if (j < 0 || j >= grp.length) return;
    const a = ids.indexOf(id), b = ids.indexOf(grp[j]);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    order(ids);
  }

  return (
    <div className="modal">
      <div className="shade" onClick={onClose} />
      <form onSubmit={(e) => { e.preventDefault(); onSave(payload()); }} className="mbox" style={{ maxWidth: 940 }} data-lenis-prevent>
        <div className="dhead">
          <div><p className="sub">{product ? "UBAH PRODUK" : "PRODUK BARU"}</p><h3 className="text-lg font-extrabold">{product?.name || "Tambah produk"}</h3></div>
          <button type="button" className="btn alt sm" onClick={onClose}>Tutup</button>
        </div>

        <div className="p-6">
          <h4 className={`${h4} mt-0`}>Informasi dasar</h4>
          <div className="grid gap-x-3 sm:grid-cols-[1fr_180px_150px]">
            <label className="field">Nama<input required value={f.name} onChange={set("name")} /></label>
            <label className="field">Kategori
              <select required value={f.category} onChange={set("category")}>
                <option value="" disabled>Pilih</option>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <label className="field">Status
              <select value={f.status} onChange={set("status")}><option value="draft">Draft</option><option value="active">Aktif</option><option value="archived">Arsip</option></select>
            </label>
          </div>
          <label className="field">
            <span className="flex justify-between">Deskripsi<span className="num font-normal normal-case tracking-normal text-[var(--mute)]">{f.description.length}/1000</span></span>
            <textarea required rows={3} maxLength={1000} value={f.description} onChange={set("description")} className={area} placeholder="Tampil di kartu produk dan halaman detail." />
          </label>

          <h4 className={h4}>Harga dan pengiriman</h4>
          <div className="grid gap-x-3 sm:grid-cols-3">
            <label className="field">Harga (Rp)<input type="number" min={0} required value={f.price} onChange={set("price")} /></label>
            <label className="field">Harga coret (opsional)<input type="number" min={0} value={f.compare_at_price} onChange={set("compare_at_price")} placeholder="Harus lebih besar dari harga" /></label>
            <label className="field">Berat paket (gram)<input type="number" min={1} required value={f.weight_grams} onChange={set("weight_grams")} /></label>
          </div>

          <h4 className={h4}>Detail produk</h4>
          <div className="grid gap-x-3 sm:grid-cols-3">
            <label className="field">Bahan<input value={f.material} onChange={set("material")} placeholder="Katun combed" /></label>
            <label className="field">GSM<input type="number" min={50} value={f.gsm} onChange={set("gsm")} placeholder="240" /></label>
            <label className="field">Potongan<input value={f.fit} onChange={set("fit")} placeholder="Oversized" /></label>
          </div>
          <label className="field">Perawatan<textarea rows={2} maxLength={500} value={f.care} onChange={set("care")} className={area} placeholder="Cuci dengan air dingin, jangan diputar kering." /></label>

          <h4 className={h4}>Varian dan stok</h4>
          <div className="field">Ukuran
            <div className="pills" style={{ marginTop: 6 }}>
              {[...PRESETS, ...sizes.filter((s) => !PRESETS.includes(s))].map((s) => (
                <button type="button" key={s} className={`pill ${sizes.includes(s) ? "on" : ""}`} onClick={() => toggle(s)}>{s}</button>
              ))}
            </div>
            <div style={row}>
              <input value={custom} placeholder="Ukuran lain, mis. 32 atau All Size" style={{ marginTop: 0 }} onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSize(); } }} />
              <button type="button" className="btn alt" onClick={addSize}>Tambah</button>
            </div>
          </div>
          <div className="field">Warna
            {colors.map((c, i) => (
              <div key={i} style={row}>
                <input type="color" aria-label="Pilih warna" value={c.hex} onChange={(e) => patchColor(i, { hex: e.target.value })} style={{ width: 46, padding: 2, flexShrink: 0, marginTop: 0 }} />
                <input value={c.name} placeholder="Nama warna, mis. Hitam" style={{ marginTop: 0 }} onChange={(e) => patchColor(i, { name: e.target.value })} />
                <code className="num" style={{ fontSize: 12 }}>{c.hex.toUpperCase()}</code>
                <button type="button" className="btn alt sm" aria-label="Hapus warna" onClick={() => setColors(colors.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
            <button type="button" className="btn alt sm" style={{ marginTop: 8 }} onClick={() => setColors([...colors, { name: "", hex: "#20232c" }])}>+ Tambah warna</button>
          </div>
          <div className="scroll mt-4 border border-[var(--line)]">
            <table>
              <thead><tr><th>Varian</th><th>SKU</th><th>Stok</th></tr></thead>
              <tbody>
                {combos.map(({ s, c }) => {
                  const k = key(s, c.name);
                  return (
                    <tr key={k}>
                      <td className="whitespace-nowrap font-semibold">{[c.name, s].filter(Boolean).join(" / ") || "Standar"}</td>
                      <td><input className={`${box} h-9`} value={cells[k]?.sku ?? ""} onChange={(e) => setCell(k, { sku: e.target.value })} placeholder="Opsional" /></td>
                      <td><input className={`${box} h-9`} type="number" min={0} value={cells[k]?.stock ?? ""} onChange={(e) => setCell(k, { stock: e.target.value })} placeholder="0" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h4 className={h4}>Tabel ukuran</h4>
          <label className="field" style={{ maxWidth: 260 }}>Jenis
            <select value={chartType} onChange={(e) => setChartType(e.target.value as "" | "top" | "bottom")}>
              <option value="">Tidak ada</option><option value="top">Atasan</option><option value="bottom">Celana</option>
            </select>
          </label>
          {chartType && (sizes.length ? (
            <div className="scroll border border-[var(--line)]">
              <table>
                <thead><tr><th>Ukuran</th>{CHARTS[chartType].map((h) => <th key={h}>{h} (cm)</th>)}</tr></thead>
                <tbody>
                  {sizes.map((s) => (
                    <tr key={s}>
                      <td className="font-semibold">{s}</td>
                      {[0, 1, 2].map((i) => (
                        <td key={i}><input className={`${box} h-9`} type="number" min={0} value={chart[s]?.[i] ?? ""}
                          onChange={(e) => setChart((a) => { const r = [...(a[s] ?? ["", "", ""])]; r[i] = e.target.value; return { ...a, [s]: r }; })} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="sub">Pilih ukuran dulu, lalu isi tabelnya.</p>)}

          <h4 className={h4}>Foto produk</h4>
          {!product ? <p className="sub">Simpan produk dulu, lalu foto bisa ditambahkan di sini. Foto per warna muncul setelah warnanya tersimpan.</p> : (
            <>
              <div className="pills mb-3">
                {[["", "Umum"], ...saved.map((c) => [c, c])].map(([k, label]) => (
                  <button type="button" key={k} className={`pill ${group === k ? "on" : ""}`} onClick={() => setGroup(k)}>{label}</button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {shown.map((i, n) => (
                  <div key={i.id} className="border border-[var(--line)] bg-white p-1.5">
                    <div className="relative aspect-square bg-[var(--line)]">
                      <img src={i.url} alt="" className="absolute inset-0 h-full w-full object-contain" />
                      {i.is_main && <span className="tag absolute left-1 top-1">Utama</span>}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <button type="button" className="btn alt sm" disabled={n === 0} onClick={() => move(i.id, -1)} aria-label="Geser ke depan">←</button>
                      <button type="button" className="btn alt sm" disabled={n === shown.length - 1} onClick={() => move(i.id, 1)} aria-label="Geser ke belakang">→</button>
                      {!i.is_main && <button type="button" className="btn alt sm" onClick={() => order(sorted.map((x) => x.id), i.id)}>Utama</button>}
                      <button type="button" className="btn alt sm" onClick={() => api(`images/${i.id}`, { method: "DELETE" })} aria-label="Hapus foto">✕</button>
                    </div>
                  </div>
                ))}
              </div>
              {shown.length < 6 && (
                <label className="btn alt mt-3 cursor-pointer">+ Tambah foto{group ? ` ${group}` : " umum"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} />
                </label>
              )}
              <p className="sub mt-2">Maks. 6 foto per grup · disarankan rasio 1:1 (min. 1600×1600 px) · JPG, PNG, atau WebP · maks. 5 MB.</p>
              {note && <p role="alert" className="mt-2 text-xs font-semibold">✦ {note}</p>}
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--line)] bg-[var(--soft)] px-6 py-4">
          <button type="button" className="btn alt" onClick={onClose}>Batal</button>
          <button className="btn">Simpan produk</button>
        </div>
      </form>
    </div>
  );
}