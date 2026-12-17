"use client";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import VariantFields from "./VariantFields";
import { CATEGORIES, type Product } from "@/lib/shop";

const area =
  "mt-1.5 block w-full resize-y border border-[var(--line)] bg-[var(--soft)] p-3 text-[13px] font-normal normal-case leading-relaxed tracking-normal text-[var(--ink)] outline-none focus:border-[var(--ink)] focus:bg-white";

export default function ProductForm({ product, onSubmit, onClose }: {
  product: Product | null;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  const [desc, setDesc] = useState(product?.description ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const photo = preview ?? product?.image_url ?? null;

  // lepas URL pratinjau lama saat foto diganti atau form ditutup
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  return (
    <div className="modal">
      <div className="shade" onClick={onClose} />
      <form onSubmit={onSubmit} className="mbox" style={{ maxWidth: 880 }} data-lenis-prevent>
        <div className="dhead">
          <div>
            <p className="sub">{product ? "UBAH PRODUK" : "PRODUK BARU"}</p>
            <h3 className="text-lg font-extrabold">{product?.name || "Tambah produk"}</h3>
          </div>
          <button type="button" className="btn alt sm" onClick={onClose}>Tutup</button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[250px_1fr]">
          <div className="mx-auto w-full max-w-[220px] self-start md:max-w-none">
            <p className="field" style={{ marginBottom: 8 }}>Foto produk</p>
            <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[var(--line)]">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Pratinjau foto produk" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="px-4 text-center text-xs text-[var(--mute)]">Belum ada foto</span>
              )}
            </div>
            <label className="btn alt mt-3 w-full cursor-pointer">
              {photo ? "Ganti foto" : "Pilih foto"}
              <input name="image" type="file" accept="image/*" className="sr-only" onChange={pick} />
            </label>
            <p className="sub mt-2">Rasio 4:5, maks. 2 MB.{product?.image_url && !preview && " Tanpa foto baru, foto lama tetap dipakai."}</p>
          </div>

          <div>
            <label className="field">Nama<input name="name" required defaultValue={product?.name} /></label>
            <div className="grid gap-x-3 sm:grid-cols-3">
              <label className="field">Kategori
                <select name="category" required defaultValue={product?.category ?? ""}>
                  <option value="" disabled>Pilih</option>
                  {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <label className="field">Harga (Rp)<input name="price" type="number" min={0} required defaultValue={product?.price} /></label>
              <label className="field">Stok<input name="stock" type="number" min={0} required defaultValue={product?.stock ?? 0} /></label>
            </div>
            <label className="field">
              <span className="flex items-center justify-between">
                Deskripsi singkat
                <span className="num font-normal normal-case tracking-normal text-[var(--mute)]">{desc.length}/300</span>
              </span>
              <textarea name="description" rows={3} maxLength={300} value={desc} onChange={(e) => setDesc(e.target.value)}
                placeholder="Tampil di kartu produk, mis. Kaos oversized berbahan katun 24s." className={area} />
            </label>
            <VariantFields sizes={product?.sizes} colors={product?.colors} />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--line)] bg-[var(--soft)] px-6 py-4">
          <button type="button" className="btn alt" onClick={onClose}>Batal</button>
          <button className="btn">Simpan produk</button>
        </div>
      </form>
    </div>
  );
}