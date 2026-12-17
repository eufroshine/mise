"use client";
import { useState } from "react";

type Color = { name: string; hex: string };
const PRESETS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

// Nilainya dikirim lewat input hidden, jadi form produk tidak perlu diubah.
export default function VariantFields({ sizes: s0, colors: c0 }: { sizes?: string[] | null; colors?: Color[] | null }) {
  const [sizes, setSizes] = useState<string[]>(s0 ?? []);
  const [colors, setColors] = useState<Color[]>(c0 ?? []);
  const [custom, setCustom] = useState("");

  const toggle = (s: string) => setSizes((a) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]));
  const addCustom = () => {
    const v = custom.trim();
    if (v && !sizes.includes(v)) setSizes([...sizes, v]);
    setCustom("");
  };
  const patch = (i: number, p: Partial<Color>) => setColors((a) => a.map((c, j) => (j === i ? { ...c, ...p } : c)));
  const row = { display: "flex", gap: 8, alignItems: "center", marginTop: 8 } as const;

  return (
    <>
      <input type="hidden" name="sizes" value={JSON.stringify(sizes)} />
      <input type="hidden" name="colors" value={JSON.stringify(colors.filter((c) => c.name.trim()))} />

      <div className="field">
        Ukuran (size chart)
        <div className="pills" style={{ marginTop: 6 }}>
          {[...PRESETS, ...sizes.filter((s) => !PRESETS.includes(s))].map((s) => (
            <button type="button" key={s} className={`pill ${sizes.includes(s) ? "on" : ""}`} onClick={() => toggle(s)}>{s}</button>
          ))}
        </div>
        <div style={row}>
          <input value={custom} placeholder="Ukuran lain, mis. 32 atau All Size" style={{ marginTop: 0 }}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }} />
          <button type="button" className="btn alt" onClick={addCustom}>Tambah</button>
        </div>
      </div>

      <div className="field">
        Warna
        {colors.map((c, i) => (
          <div key={i} style={row}>
            <input type="color" aria-label="Pilih warna" value={c.hex} onChange={(e) => patch(i, { hex: e.target.value })}
              style={{ width: 46, padding: 2, flexShrink: 0, marginTop: 0 }} />
            <input value={c.name} placeholder="Nama warna, mis. Hitam" style={{ marginTop: 0 }} onChange={(e) => patch(i, { name: e.target.value })} />
            <code className="num" style={{ fontSize: 12 }}>{c.hex.toUpperCase()}</code>
            <button type="button" className="btn alt sm" aria-label="Hapus warna" onClick={() => setColors(colors.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn alt sm" style={{ marginTop: 8 }} onClick={() => setColors([...colors, { name: "", hex: "#20232c" }])}>+ Tambah warna</button>
      </div>
    </>
  );
}