"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { errorMessage } from "@/lib/adminApi";
import { CATEGORIES, rupiah } from "@/lib/shop";

type Addr = { label: string; recipient_name: string; recipient_phone: string; province: string; city: string; district: string; village?: string | null; postal_code: string; full_address: string; courier_note?: string | null };
type Fit = { height?: number | null; weight?: number | null; preferred?: string | null; categories?: string[] | null };
type Profile = { name: string; email: string; onboarded: boolean; member_id: string; phone?: string | null; nickname?: string | null; birthdate?: string | null; gender?: string | null; fit?: Fit | null; address?: Addr | null; marketing_opt_in?: boolean };
// bentuk data order mengikuti AuthController::orders; semua field dibaca dengan aman
type Order = { id: number | string; status?: string; total?: number; created_at?: string; items?: { name: string; qty: number; price: number; size?: string | null; color?: string | null }[] };

const TABS = [["profil", "Profil"], ["pesanan", "Pesanan"], ["alamat", "Alamat"], ["pengaturan", "Pengaturan"]] as const;
const STATUS: Record<string, string> = { pending: "Menunggu bayar", paid: "Dibayar", expired: "Kedaluwarsa", failed: "Gagal", review: "Ditinjau" };
const digits = (v: string) => v.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "").slice(0, 13);
const fmt = (d: string) => (d.length <= 3 ? d : d.length <= 7 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`);
const initials = (n: string) => n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "M";

const box = "w-full border border-silver bg-offwhite px-3.5 py-2.5 text-sm outline-none transition focus:border-charcoal";
const btn = "bg-charcoal px-7 py-3.5 text-sm font-semibold text-offwhite transition hover:bg-slate disabled:opacity-40";
const eyebrow = "flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-steel before:h-px before:w-6 before:bg-charcoal";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate">{label}</span>{children}</label>;
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`border px-4 py-2.5 text-xs font-medium transition ${on ? "border-charcoal bg-charcoal font-semibold text-offwhite" : "border-silver bg-offwhite text-slate hover:border-charcoal"}`}>{children}</button>;
}
function Phone({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex border border-silver bg-offwhite focus-within:border-charcoal">
      <span className="flex items-center border-r border-silver bg-silver/60 px-3 font-mono text-xs font-bold">+62</span>
      <input type="tel" inputMode="numeric" value={fmt(value)} onChange={(e) => onChange(digits(e.target.value))} className="flex-1 bg-transparent px-3 py-2.5 font-mono text-sm outline-none" />
    </div>
  );
}
const Title = ({ tag, children }: { tag: string; children: string }) => (
  <div><p className={eyebrow}>{tag}</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight">{children}</h2></div>
);

export default function AccountView() {
  const router = useRouter();
  const [p, setP] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("profil");
  const [f, setF] = useState({ name: "", nickname: "", phone: "", birthdate: "", gender: "", height: "", weight: "", preferred: "Regular", cats: [] as string[], marketing: false });
  const [a, setA] = useState<Addr | null>(null);
  const [filter, setFilter] = useState("Semua");
  const [open, setOpen] = useState<string | number | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const fill = useCallback((u: Profile) => {
    setP(u);
    setA(u.address ?? null);
    setF({ name: u.name, nickname: u.nickname ?? "", phone: u.phone ?? "", birthdate: (u.birthdate ?? "").slice(0, 10), gender: u.gender ?? "", height: u.fit?.height ? String(u.fit.height) : "", weight: u.fit?.weight ? String(u.fit.weight) : "", preferred: u.fit?.preferred ?? "Regular", cats: u.fit?.categories ?? [], marketing: !!u.marketing_opt_in });
  }, []);

  useEffect(() => {
    fetch("/account-api/me/profile").then(async (r) => {
      if (r.status === 401) return window.location.replace("/login");
      if (!r.ok) return setNote("Gagal memuat akun.");
      const u: Profile = await r.json();
      if (!u.onboarded) return router.replace("/onboarding"); // sesuaikan dengan alamat halaman onboarding
      fill(u);
    }).catch(() => setNote("Tidak bisa terhubung ke server."));
    fetch("/account-api/me/orders").then((r) => (r.ok ? r.json() : [])).then((o) => setOrders(Array.isArray(o) ? o : o.data ?? [])).catch(() => setOrders([]));
  }, [router, fill]);

  // backend memakai endpoint onboarding yang sama untuk menyimpan perubahan profil dan alamat utama
  async function save(e: React.FormEvent, extra?: Partial<typeof f>) {
    e.preventDefault();
    if (!a) return;
    const v = { ...f, ...extra };
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/account-api/me/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v.name.trim(), nickname: v.nickname.trim() || null, phone: v.phone, birthdate: v.birthdate || null, gender: v.gender || null,
          address: { ...a, village: a.village || null, courier_note: a.courier_note || null },
          fit: { height: v.height ? +v.height : null, weight: v.weight ? +v.weight : null, preferred: v.preferred, categories: v.cats },
          marketing_opt_in: v.marketing, terms: true,
        }),
      });
      if (!res.ok) setNote(await errorMessage(res));
      else { fill(await res.json()); setNote("Perubahan disimpan."); }
    } catch { setNote("Tidak bisa terhubung ke server."); }
    setBusy(false);
  }
  async function logout() {
    try { await fetch("/account-api/logout", { method: "POST" }); } catch {}
    window.location.assign("/");
  }

  if (!p || !a) return <main className="grid min-h-[60vh] place-items-center text-slate">{note || "Memuat…"}</main>;

  const setAddr = (k: keyof Addr, v: string) => setA({ ...a, [k]: v });
  const statuses = ["Semua", ...Array.from(new Set((orders ?? []).map((o) => o.status ?? "").filter(Boolean)))];
  const shown = (orders ?? []).filter((o) => filter === "Semua" || o.status === filter);
  const Msg = () => (note ? <p role="status" className="border-l-[3px] border-charcoal bg-silver/40 px-3 py-2.5 text-xs font-semibold">✦ {note}</p> : null);

  return (
    <main>
      <section className="relative overflow-hidden border-b border-silver text-offwhite" style={{ background: "linear-gradient(110deg,#454b59,#20232c)" }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-25" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <polygon points="0,420 420,40 760,420" fill="#737c8d" /><polygon points="620,420 1080,0 1440,260 1440,420" fill="#20232c" /><line x1="360" y1="0" x2="360" y2="420" stroke="#aeb3bd" opacity=".3" />
        </svg>
        <div className="relative mx-auto flex max-w-7xl items-center gap-5 px-6 pb-8 pt-10 sm:gap-7 sm:pt-14">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-offwhite text-2xl font-extrabold text-charcoal sm:h-20 sm:w-20 sm:text-3xl">{initials(p.name)}</div>
          <div className="min-w-0">
            <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-silver before:h-px before:w-7 before:bg-cool">Member account</p>
            <h1 className="mt-2 truncate text-3xl font-extrabold tracking-tight sm:text-5xl">{p.nickname || p.name}.</h1>
            <p className="mt-1.5 truncate text-xs text-silver sm:text-sm">{p.email}</p>
          </div>
        </div>
        <div className="relative border-t border-steel/40 bg-charcoal/45">
          <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-steel/35">
            {[["Pesanan", orders ? orders.length : "—"], ["Alamat", 1], ["ID Member", p.member_id]].map(([k, v]) => (
              <div key={k} className="px-4 py-4 sm:px-8"><span className="block font-mono text-[10px] uppercase tracking-wider text-cool">{k}</span><span className="mt-0.5 block truncate text-lg font-bold sm:text-2xl">{v}</span></div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-10 lg:flex-row lg:gap-14 lg:py-16">
        <aside className="shrink-0 lg:sticky lg:top-24 lg:w-[250px] lg:self-start">
          <div className="mb-7 hidden lg:block">
            <div className="mb-3 h-[1.5px] w-7 bg-charcoal" /><h2 className="text-3xl font-extrabold tracking-tight">Account.</h2>
            <p className="mt-3 text-xs leading-relaxed text-steel">Kelola profil, pesanan, dan alamat Anda.</p>
          </div>
          <nav aria-label="Menu akun" className="flex overflow-x-auto border-b border-silver [scrollbar-width:none] lg:flex-col lg:border-b-0">
            {TABS.map(([k, l]) => (
              <button key={k} onClick={() => { setTab(k); setNote(""); }} aria-current={tab === k ? "page" : undefined}
                className={`flex shrink-0 items-center justify-between gap-2 border-b-2 px-4 py-3 text-left text-sm transition lg:border-b-0 lg:border-l-2 ${tab === k ? "border-charcoal bg-silver/45 font-bold" : "border-transparent font-medium text-steel hover:text-charcoal"}`}>
                {l}{k === "pesanan" && !!orders?.length && <span className="bg-silver px-1.5 py-0.5 font-mono text-[10px]">{orders.length}</span>}
              </button>
            ))}
          </nav>
          <button onClick={logout} className="mt-6 hidden px-4 text-sm font-medium text-slate hover:text-charcoal lg:block">Keluar →</button>
        </aside>

        <section key={tab} className="page-fade min-w-0 flex-1">
          {tab === "profil" && (
            <form onSubmit={save} className="max-w-2xl space-y-6">
              <Title tag="INFORMASI PRIBADI">Profil.</Title>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nama lengkap"><input required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={box} /></Field>
                <Field label="Nama panggilan (opsional)"><input maxLength={40} value={f.nickname} onChange={(e) => setF({ ...f, nickname: e.target.value })} className={box} /></Field>
                <Field label="Email"><input readOnly value={p.email} className={`${box} bg-silver font-mono text-xs text-slate`} /></Field>
                <Field label="Nomor WhatsApp / HP"><Phone value={f.phone} onChange={(v) => setF({ ...f, phone: v })} /></Field>
                <Field label="Tanggal lahir"><input type="date" value={f.birthdate} onChange={(e) => setF({ ...f, birthdate: e.target.value })} className={`${box} font-mono text-xs`} /></Field>
              </div>
              <div><span className="mb-2 block text-xs font-medium text-slate">Jenis kelamin</span>
                <div className="grid gap-2.5 sm:grid-cols-3">{["Pria", "Wanita", "Lainnya"].map((g) => <Chip key={g} on={f.gender === g} onClick={() => setF({ ...f, gender: f.gender === g ? "" : g })}>{g}</Chip>)}</div>
              </div>
              <Msg /><button disabled={busy} className={btn}>{busy ? "Menyimpan…" : "Simpan Perubahan →"}</button>
            </form>
          )}

          {tab === "pesanan" && (
            <div className="space-y-7">
              <Title tag="RIWAYAT TRANSAKSI">Pesanan.</Title>
              <div className="flex gap-6 overflow-x-auto border-b border-silver [scrollbar-width:none]">
                {statuses.map((s) => <button key={s} onClick={() => setFilter(s)} className={`-mb-px shrink-0 border-b-2 pb-3 text-xs font-semibold ${filter === s ? "border-charcoal" : "border-transparent text-steel hover:text-charcoal"}`}>{STATUS[s] ?? s}</button>)}
              </div>
              {orders === null && <p className="text-sm text-slate">Memuat pesanan…</p>}
              {orders && !shown.length && <p className="border border-silver p-12 text-center text-xs text-steel">Belum ada pesanan. <Link href="/shop" className="underline">Mulai belanja</Link></p>}
              <div className="space-y-5">
                {shown.map((o) => {
                  const on = open === o.id;
                  const total = o.total ?? (o.items ?? []).reduce((n, i) => n + i.price * i.qty, 0);
                  return (
                    <article key={o.id} className="border border-silver">
                      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                        <div>
                          <p className="flex items-center gap-2.5"><span className="font-mono text-xs font-bold">#{o.id}</span>{o.status && <span className="bg-charcoal px-2 py-0.5 text-[10px] font-semibold text-offwhite">{STATUS[o.status] ?? o.status}</span>}</p>
                          <p className="mt-1 text-xs text-steel">{o.created_at ? new Date(o.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : ""}{o.items ? ` · ${o.items.length} item` : ""}</p>
                        </div>
                        <div className="flex items-center gap-5"><span className="font-mono text-sm font-bold">{rupiah(total)}</span><button onClick={() => setOpen(on ? null : o.id)} className="text-xs font-semibold">{on ? "Tutup" : "Detail →"}</button></div>
                      </div>
                      {on && (
                        <ul className="space-y-2 border-t border-silver bg-silver/25 p-5 text-xs">
                          {(o.items ?? []).map((i, k) => <li key={k} className="flex justify-between gap-3"><span>{i.name} <span className="font-mono text-steel">{[i.size, i.color].filter(Boolean).join(", ")} ×{i.qty}</span></span><span className="font-mono">{rupiah(i.price * i.qty)}</span></li>)}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "alamat" && (
            <form onSubmit={save} className="max-w-2xl space-y-6">
              <Title tag="ALAMAT UTAMA">Alamat.</Title>
              <div><span className="mb-2 block text-xs font-medium text-slate">Label</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{["Rumah", "Kantor", "Kost", "Lainnya"].map((l) => <Chip key={l} on={a.label === l} onClick={() => setAddr("label", l)}>{l}</Chip>)}</div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nama penerima"><input required value={a.recipient_name} onChange={(e) => setAddr("recipient_name", e.target.value)} className={box} /></Field>
                <Field label="No. HP penerima"><Phone value={a.recipient_phone} onChange={(v) => setAddr("recipient_phone", v)} /></Field>
                <Field label="Provinsi"><input required value={a.province} onChange={(e) => setAddr("province", e.target.value)} className={box} /></Field>
                <Field label="Kota / Kabupaten"><input required value={a.city} onChange={(e) => setAddr("city", e.target.value)} className={box} /></Field>
                <Field label="Kecamatan"><input required value={a.district} onChange={(e) => setAddr("district", e.target.value)} className={box} /></Field>
                <div className="grid grid-cols-5 gap-3">
                  <div className="col-span-3"><Field label="Kelurahan"><input value={a.village ?? ""} onChange={(e) => setAddr("village", e.target.value)} className={box} /></Field></div>
                  <div className="col-span-2"><Field label="Kode pos"><input required pattern="[0-9]{5}" maxLength={5} inputMode="numeric" value={a.postal_code} onChange={(e) => setAddr("postal_code", e.target.value.replace(/\D/g, ""))} className={`${box} font-mono`} /></Field></div>
                </div>
              </div>
              <Field label="Alamat lengkap"><textarea required minLength={10} maxLength={300} rows={3} value={a.full_address} onChange={(e) => setAddr("full_address", e.target.value)} className={`${box} resize-none`} /></Field>
              <Field label="Patokan / catatan kurir"><input maxLength={150} value={a.courier_note ?? ""} onChange={(e) => setAddr("courier_note", e.target.value)} className={box} /></Field>
              <Msg /><button disabled={busy} className={btn}>{busy ? "Menyimpan…" : "Simpan Alamat →"}</button>
            </form>
          )}

          {tab === "pengaturan" && (
            <form onSubmit={save} className="max-w-2xl space-y-8">
              <Title tag="PREFERENSI">Pengaturan.</Title>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Tinggi badan (cm)"><input type="number" min={120} max={220} value={f.height} onChange={(e) => setF({ ...f, height: e.target.value })} className={`${box} font-mono`} /></Field>
                <Field label="Berat badan (kg)"><input type="number" min={30} max={160} value={f.weight} onChange={(e) => setF({ ...f, weight: e.target.value })} className={`${box} font-mono`} /></Field>
              </div>
              <div><span className="mb-2 block text-xs font-medium text-slate">Fit favorit</span>
                <div className="grid grid-cols-3 gap-2.5">{["Slim", "Regular", "Oversized"].map((x) => <Chip key={x} on={f.preferred === x} onClick={() => setF({ ...f, preferred: x })}>{x}</Chip>)}</div>
              </div>
              <div><span className="mb-2 block text-xs font-medium text-slate">Kategori favorit</span>
                <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Chip key={c.slug} on={f.cats.includes(c.name)} onClick={() => setF({ ...f, cats: f.cats.includes(c.name) ? f.cats.filter((x) => x !== c.name) : [...f.cats, c.name] })}>{c.name}</Chip>)}</div>
              </div>
              <label className="flex cursor-pointer items-start gap-3 border border-silver p-4 text-xs leading-relaxed text-slate">
                <input type="checkbox" checked={f.marketing} onChange={(e) => setF({ ...f, marketing: e.target.checked })} className="mt-0.5 h-4 w-4 accent-charcoal" />
                Kirimi saya info rilis baru dan penawaran lewat email.
              </label>
              <Msg />
              <div className="flex flex-wrap items-center gap-4">
                <button disabled={busy} className={btn}>{busy ? "Menyimpan…" : "Simpan Preferensi →"}</button>
                <button type="button" onClick={logout} className="text-sm font-medium text-slate hover:text-charcoal lg:hidden">Keluar →</button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}