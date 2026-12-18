"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { errorMessage } from "@/lib/adminApi";
import { CATEGORIES } from "@/lib/shop";
import Image from "next/image";

const KEY = "mise_onboarding_v1"; // draf disimpan di browser sampai akun diaktifkan
const PROVINCES = ["Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau", "Jambi", "Sumatera Selatan", "Bangka Belitung", "Bengkulu", "Lampung", "DKI Jakarta", "Banten", "Jawa Barat", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara", "Maluku", "Maluku Utara", "Papua", "Papua Barat", "Papua Barat Daya", "Papua Tengah", "Papua Pegunungan", "Papua Selatan"];
const STEPS = [
  { code: "01", short: "Data Diri", title: "Informasi Pribadi", head: "Satu langkah lagi menuju akun Anda.", note: "Lengkapi identitas dasar agar pengiriman pesanan berjalan lancar." },
  { code: "02", short: "Alamat", title: "Alamat Pengiriman Utama", head: "Pastikan alamat pengiriman tepat.", note: "Alamat ini menjadi alamat utama akun Anda." },
  { code: "03", short: "Ukuran", title: "Preferensi Ukuran & Gaya", head: "Atur preferensi fit Anda.", note: "Langkah ini opsional dan bisa dilengkapi nanti." },
  { code: "04", short: "Konfirmasi", title: "Tinjau & Aktivasi Akun", head: "Periksa kembali sebelum aktivasi.", note: "Pastikan data akurat, lalu setujui ketentuan." },
];

type D = {
  name: string; nickname: string; phone: string; birthdate: string; gender: string;
  label: string; same: boolean; rName: string; rPhone: string;
  province: string; city: string; district: string; village: string; postal: string; full: string; note: string;
  height: string; weight: string; fit: string; cats: string[]; terms: boolean; marketing: boolean;
};
const empty: D = {
  name: "", nickname: "", phone: "", birthdate: "", gender: "", label: "Rumah", same: true, rName: "", rPhone: "",
  province: "", city: "", district: "", village: "", postal: "", full: "", note: "",
  height: "", weight: "", fit: "Regular", cats: [], terms: false, marketing: false,
};

const digits = (v: string) => v.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "").slice(0, 13);
const fmt = (d: string) => (d.length <= 3 ? d : d.length <= 7 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`);
const addrLine = (d: D) => [d.full.trim(), d.village && `Kel. ${d.village}`, d.district && `Kec. ${d.district}`, d.city, d.province, d.postal].filter(Boolean).join(", ");

// perkiraan ukuran atasan dari tinggi dan berat badan (hanya saran, bukan jaminan)
function recommend(h: string, w: string) {
  const H = +h, W = +w;
  if (!H || !W || H < 120 || W < 30) return null;
  const bmi = W / (H / 100) ** 2;
  if (W < 54 || H < 163) return "S";
  if (W < 66 && H < 174 && bmi < 23.5) return "M";
  if (W < 78 && bmi < 26) return "L";
  return W < 92 ? "XL" : "XXL";
}

function check(step: number, d: D) {
  const e: Record<string, string> = {};
  if (step === 1) {
    if (d.name.trim().length < 2) e.name = "Nama lengkap wajib diisi (minimal 2 karakter).";
    if (d.phone.length < 9) e.phone = "Masukkan nomor WhatsApp/HP yang valid (9–13 digit).";
  }
  if (step === 2) {
    if ((d.same ? d.name : d.rName).trim().length < 2) e.rName = "Nama penerima wajib diisi.";
    if ((d.same ? d.phone : d.rPhone).length < 9) e.rPhone = "No. HP penerima tidak valid.";
    if (!d.province) e.province = "Pilih provinsi.";
    if (!d.city.trim()) e.city = "Isi kota/kabupaten.";
    if (!d.district.trim()) e.district = "Isi kecamatan.";
    if (!/^\d{5}$/.test(d.postal)) e.postal = "Kode pos wajib 5 digit angka.";
    if (d.full.trim().length < 10) e.full = "Alamat lengkap minimal 10 karakter.";
  }
  if (step === 3) {
    if (d.height && (+d.height < 120 || +d.height > 220)) e.height = "Tinggi 120–220 cm.";
    if (d.weight && (+d.weight < 30 || +d.weight > 160)) e.weight = "Berat 30–160 kg.";
  }
  return e;
}

const box = (bad?: string) => `w-full border bg-offwhite px-3.5 py-2.5 text-sm outline-none transition focus:border-charcoal ${bad ? "border-b-2 border-charcoal" : "border-silver"}`;
const primary = "bg-charcoal px-7 py-3.5 text-sm font-semibold text-offwhite transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-40";
const ghost = "border border-silver px-5 py-3 text-xs font-medium text-slate transition hover:border-charcoal hover:text-charcoal";

function Field({ label, optional, error, children }: { label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate">{label}{optional && <span className="text-steel"> (opsional)</span>}</span>
      {children}
      {error && <span role="alert" className="mt-1.5 block text-xs font-medium">✦ {error}</span>}
    </label>
  );
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`border px-4 py-2.5 text-xs font-medium transition ${on ? "border-charcoal bg-charcoal font-semibold text-offwhite" : "border-silver bg-offwhite text-slate hover:border-charcoal"}`}>
      {children}
    </button>
  );
}
function Phone({ value, onChange, bad }: { value: string; onChange: (v: string) => void; bad?: string }) {
  return (
    <div className={`flex border bg-offwhite transition focus-within:border-charcoal ${bad ? "border-b-2 border-charcoal" : "border-silver"}`}>
      <span className="flex items-center border-r border-silver bg-silver/60 px-3 font-mono text-xs font-bold">+62</span>
      <input type="tel" inputMode="numeric" value={fmt(value)} onChange={(e) => onChange(digits(e.target.value))} placeholder="812-8840-9012" className="flex-1 bg-transparent px-3 py-2.5 font-mono text-sm outline-none" />
    </div>
  );
}
function Head({ n, tag, title, note }: { n: number; tag: string; title: string; note: string }) {
  return (
    <div className="border-b border-silver pb-5">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">LANGKAH 0{n} DARI 04 · {tag}</span>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-1.5 text-xs text-slate sm:text-sm">{note}</p>
    </div>
  );
}
function Nav({ back, children }: { back?: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-silver pt-6">
      {back ? <button type="button" onClick={back} className={ghost}>← Kembali</button> : <span />}
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

export default function OnboardingFlow() {
  const router = useRouter();
  const [d, setD] = useState<D>(empty);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    let draft: Partial<D> = {};
    try { draft = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch {}
    fetch("/account-api/me/profile")
      .then(async (r) => {
        if (r.status === 401) return window.location.replace("/login");
        if (!r.ok) return;
        const p = await r.json();
        if (p.onboarded) return router.replace("/account"); // sudah selesai
        setEmail(p.email);
        setD({ ...empty, name: p.name ?? "", ...draft });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [router]);
  useEffect(() => { if (ready && !done) localStorage.setItem(KEY, JSON.stringify(d)); }, [d, ready, done]);

  const set = <K extends keyof D>(k: K, v: D[K]) => setD((a) => ({ ...a, [k]: v }));
  const go = (n: number) => { setErr({}); setStep(n); setReached((r) => Math.max(r, n)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const next = () => { const e = check(step, d); setErr(e); if (Object.keys(e).length) return; go(step + 1); };

  async function activate() {
    for (const s of [1, 2, 3]) { const e = check(s, d); if (Object.keys(e).length) { setErr(e); setStep(s); return; } }
    if (!d.terms) return setMsg("Setujui ketentuan untuk mengaktifkan akun.");
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/account-api/me/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.name.trim(), nickname: d.nickname.trim() || null, phone: d.phone, birthdate: d.birthdate || null, gender: d.gender || null,
          address: {
            label: d.label, recipient_name: (d.same ? d.name : d.rName).trim(), recipient_phone: d.same ? d.phone : d.rPhone,
            province: d.province, city: d.city.trim(), district: d.district.trim(), village: d.village.trim() || null,
            postal_code: d.postal, full_address: d.full.trim(), courier_note: d.note.trim() || null,
          },
          fit: { height: d.height ? +d.height : null, weight: d.weight ? +d.weight : null, preferred: d.fit, categories: d.cats },
          marketing_opt_in: d.marketing, terms: true,
        }),
      });
      if (!res.ok) { setMsg(await errorMessage(res)); setBusy(false); return; }
      const p = await res.json();
      localStorage.removeItem(KEY);
      setDone(p.member_id);
    } catch {
      setMsg("Tidak bisa terhubung ke server.");
    }
    setBusy(false);
  }

  if (!ready) return <main className="grid min-h-screen place-items-center text-slate">Memuat…</main>;

  const size = recommend(d.height, d.weight);
  const rn = d.same ? d.name : d.rName;
  const rp = d.same ? d.phone : d.rPhone;

  if (done) {
    return (
      <main className="page-fade mx-auto max-w-3xl space-y-8 px-6 py-16">
        <div className="p-8 text-offwhite sm:p-12" style={{ background: "linear-gradient(125deg,#20232c,#454b59)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-silver">✓ Akun aktif</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Akun Anda Telah Aktif.</h1>
          <p className="mt-2 text-sm text-silver">Selamat datang di mise, <b>{d.nickname || d.name}</b>.</p>
          <p className="mt-6 inline-block border border-cool/60 px-4 py-2.5 font-mono text-sm font-bold">{done}</p>
        </div>
        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="border border-silver bg-white p-5"><p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-steel">Profil</p><b>{d.name}</b><p className="mt-0.5 text-slate">{email}</p><p className="font-mono text-slate">+62 {fmt(d.phone)}</p></div>
          <div className="border border-silver bg-white p-5"><p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-steel">Alamat utama · {d.label}</p><p className="leading-relaxed text-slate">{addrLine(d)}</p></div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/shop" className={primary}>Mulai Belanja →</Link>
          <Link href="/account" className={ghost + " py-3.5"}>Lihat Akun</Link>
        </div>
      </main>
    );
  }

  const meta = STEPS[step - 1];
  const pct = step * 25;
  const list: [string, boolean][] = [
    ["Akun email & sandi", true],
    ["Informasi pribadi", !Object.keys(check(1, d)).length],
    ["Alamat pengiriman utama", !Object.keys(check(2, d)).length],
    ["Preferensi ukuran", !!(d.height && d.weight)],
    ["Konfirmasi & aktivasi", d.terms],
  ];
  const ChangeBtn = ({ n }: { n: number }) => <button type="button" onClick={() => go(n)} className="text-xs font-semibold underline">Ubah</button>;

  return (
    <div className="flex min-h-screen flex-col bg-offwhite">
      <header className="sticky top-0 z-40 border-b border-silver bg-offwhite/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="text-3xl font-extrabold tracking-tighter">mise</Link>
          <nav aria-label="Tahapan" className="hidden items-center gap-7 text-xs lg:flex">
            {STEPS.map((s, i) => {
              const n = i + 1, can = n <= reached;
              return (
                <button key={s.code} type="button" disabled={!can} onClick={() => go(n)}
                  className={`relative flex items-center gap-1.5 py-2 ${step === n ? "font-bold" : can ? "font-medium text-slate hover:text-charcoal" : "cursor-not-allowed text-cool"}`}>
                  <span className="font-mono text-[11px]">{s.code}</span>{s.short}
                  {step === n && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-charcoal" />}
                </button>
              );
            })}
          </nav>
          <Link href="/account" className="border border-silver px-3 py-1.5 text-[11px] font-semibold transition hover:bg-silver/60">Simpan &amp; Nanti</Link>
        </div>
      </header>

      <main className="grid flex-1 lg:grid-cols-12">
        <aside className="relative isolate flex flex-col overflow-hidden text-offwhite lg:sticky lg:top-16 lg:col-span-4 lg:h-[calc(100vh-4rem)]" style={{ background: "linear-gradient(155deg,#20232c,#454b59)" }}>
            {/* foto latar: atur opacity-45 untuk lebih terang/redup */}
            <Image src="/onboarding.jpg" alt="" aria-hidden fill sizes="(min-width: 1024px) 33vw, 100vw" priority className="-z-20 object-cover object-[50%_22%] opacity-45 grayscale-[30%]" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal/80 via-charcoal/30 to-charcoal/85" />

            <div className="relative space-y-6 p-6 lg:p-10">
                <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-silver"><span className="h-px w-6 bg-cool" />Lengkapi data akun</p>
                <p className="font-mono text-5xl font-bold leading-none">{meta.code} <span className="text-3xl font-normal text-cool">/ 04</span></p>
                <div>
                <div className="flex justify-between font-mono text-[11px] text-silver"><span>{meta.title}</span><b className="text-offwhite">{pct}%</b></div>
                <div className="mt-2 h-1 bg-slate/80"><div className="h-full bg-offwhite transition-all duration-300" style={{ width: `${pct}%` }} /></div>
                </div>
                <div className="hidden lg:block"><h2 className="text-xl font-semibold leading-snug">{meta.head}</h2><p className="mt-2 text-xs leading-relaxed text-silver">{meta.note}</p></div>
                <ul className="hidden space-y-2.5 border-t border-steel/40 pt-5 text-xs lg:block">
                {list.map(([label, on]) => (
                    <li key={label} className={`flex items-center gap-2.5 ${on ? "text-offwhite" : "text-cool"}`}>
                    <span className={`flex h-4 w-4 items-center justify-center border font-mono text-[10px] ${on ? "border-offwhite bg-offwhite font-bold text-charcoal" : "border-cool/70"}`}>{on ? "✓" : ""}</span>{label}
                    </li>
                ))}
                </ul>
            </div>

            <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-steel/40 bg-charcoal/70 px-6 py-4 backdrop-blur-sm lg:px-10">
                <div className="min-w-0"><p className="font-mono text-[10px] uppercase tracking-wider text-cool">Email akun</p><p className="truncate font-mono text-xs">{email}</p></div>
                <span className="shrink-0 bg-offwhite px-2.5 py-1 font-mono text-[10px] font-bold text-charcoal">Belum aktif</span>
            </div>
        </aside>

        <section className="px-4 py-8 sm:px-10 lg:col-span-8 lg:px-14 lg:py-12">
          <div key={step} className="page-fade mx-auto max-w-[700px]">
            {step === 1 && (
              <div className="space-y-7">
                <Head n={1} tag="WAJIB" title="Informasi Pribadi." note="Data dasar untuk identifikasi akun dan komunikasi pesanan." />
                <Field label="Email akun"><input readOnly value={email} className={`${box()} bg-silver font-mono text-xs text-slate`} /></Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Nama lengkap *" error={err.name}><input value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="Raka Pratama" autoComplete="name" className={box(err.name)} /></Field>
                  <Field label="Nama panggilan" optional><input value={d.nickname} maxLength={40} onChange={(e) => set("nickname", e.target.value)} placeholder={d.name.split(" ")[0] || "Raka"} className={box()} /></Field>
                  <Field label="Nomor WhatsApp / HP *" error={err.phone}><Phone value={d.phone} onChange={(v) => set("phone", v)} bad={err.phone} /></Field>
                  <Field label="Tanggal lahir" optional><input type="date" value={d.birthdate} onChange={(e) => set("birthdate", e.target.value)} className={`${box()} font-mono text-xs`} /></Field>
                </div>
                <div>
                  <span className="mb-2 block text-xs font-medium text-slate">Jenis kelamin <span className="text-steel">(opsional)</span></span>
                  <div className="grid gap-2.5 sm:grid-cols-3">{["Pria", "Wanita", "Lainnya"].map((g) => <Chip key={g} on={d.gender === g} onClick={() => set("gender", d.gender === g ? "" : g)}>{g}</Chip>)}</div>
                </div>
                <Nav><button onClick={next} className={primary}>Lanjutkan ke Alamat →</button></Nav>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <Head n={2} tag="WAJIB" title="Alamat Pengiriman Utama." note="Alamat ini menjadi alamat utama akun Anda." />
                <div>
                  <span className="mb-2 block text-xs font-medium text-slate">Label alamat</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{["Rumah", "Kantor", "Kost", "Lainnya"].map((l) => <Chip key={l} on={d.label === l} onClick={() => set("label", l)}>{l}</Chip>)}</div>
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate">
                  <input type="checkbox" checked={d.same} onChange={(e) => set("same", e.target.checked)} className="h-4 w-4 accent-charcoal" />Penerima sama dengan informasi pribadi
                </label>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Nama penerima *" error={err.rName}><input value={rn} readOnly={d.same} onChange={(e) => set("rName", e.target.value)} className={`${box(err.rName)} ${d.same ? "bg-silver text-slate" : ""}`} /></Field>
                  <Field label="No. HP penerima *" error={err.rPhone}>{d.same ? <Phone value={rp} onChange={() => {}} /> : <Phone value={d.rPhone} onChange={(v) => set("rPhone", v)} bad={err.rPhone} />}</Field>
                  <Field label="Provinsi *" error={err.province}>
                    <select value={d.province} onChange={(e) => set("province", e.target.value)} className={box(err.province)}>
                      <option value="">Pilih provinsi…</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label="Kota / Kabupaten *" error={err.city}><input value={d.city} onChange={(e) => set("city", e.target.value)} placeholder="Kota Bandung" className={box(err.city)} /></Field>
                  <Field label="Kecamatan *" error={err.district}><input value={d.district} onChange={(e) => set("district", e.target.value)} placeholder="Coblong" className={box(err.district)} /></Field>
                  <div className="grid grid-cols-5 gap-3">
                    <div className="col-span-3"><Field label="Kelurahan" optional><input value={d.village} onChange={(e) => set("village", e.target.value)} className={box()} /></Field></div>
                    <div className="col-span-2"><Field label="Kode pos *" error={err.postal}><input value={d.postal} inputMode="numeric" maxLength={5} onChange={(e) => set("postal", e.target.value.replace(/\D/g, "").slice(0, 5))} placeholder="40132" className={`${box(err.postal)} font-mono`} /></Field></div>
                  </div>
                </div>
                <Field label="Alamat lengkap *" error={err.full}><textarea rows={3} value={d.full} maxLength={300} onChange={(e) => set("full", e.target.value)} placeholder="Nama jalan, nomor rumah, blok, RT/RW…" className={`${box(err.full)} resize-none`} /></Field>
                <Field label="Patokan / catatan kurir" optional><input value={d.note} maxLength={150} onChange={(e) => set("note", e.target.value)} placeholder="Pagar abu-abu di samping minimarket" className={box()} /></Field>
                <div className="border border-silver bg-silver/35 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-steel">Pratinjau alamat pengiriman · {d.label}</p>
                  <p className="mt-1 text-xs leading-relaxed">{addrLine(d) || "Lengkapi kolom alamat untuk melihat pratinjau."}</p>
                </div>
                <Nav back={() => go(1)}><button onClick={next} className={primary}>Lanjutkan →</button></Nav>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-7">
                <Head n={3} tag="OPSIONAL" title="Preferensi Ukuran & Gaya." note="Membantu kami menyarankan ukuran. Boleh dilewati." />
                <div className="border border-silver bg-silver/35 p-4 text-xs leading-relaxed text-slate">
                  Metode pembayaran dipilih saat checkout lewat Midtrans. Data kartu tidak pernah disimpan di mise.
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Tinggi badan (cm)" error={err.height}><input type="number" value={d.height} onChange={(e) => set("height", e.target.value)} placeholder="175" className={`${box(err.height)} font-mono`} /></Field>
                  <Field label="Berat badan (kg)" error={err.weight}><input type="number" value={d.weight} onChange={(e) => set("weight", e.target.value)} placeholder="68" className={`${box(err.weight)} font-mono`} /></Field>
                </div>
                <div className="flex items-center justify-between gap-4 border border-silver bg-silver/45 p-4">
                  <div><p className="font-mono text-[10px] uppercase tracking-wider text-steel">Perkiraan ukuran atasan</p><p className="mt-1 text-xs text-slate">{size ? "Berdasarkan tinggi dan berat badan. Cek tabel ukuran di tiap produk." : "Isi tinggi dan berat badan untuk mendapat perkiraan."}</p></div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-charcoal font-mono text-lg font-bold text-offwhite">{size ?? "—"}</div>
                </div>
                <div>
                  <span className="mb-2 block text-xs font-medium text-slate">Fit favorit</span>
                  <div className="grid grid-cols-3 gap-2.5">{["Slim", "Regular", "Oversized"].map((f) => <Chip key={f} on={d.fit === f} onClick={() => set("fit", f)}>{f}</Chip>)}</div>
                </div>
                <div>
                  <span className="mb-2 block text-xs font-medium text-slate">Kategori favorit (boleh lebih dari satu)</span>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => <Chip key={c.slug} on={d.cats.includes(c.name)} onClick={() => set("cats", d.cats.includes(c.name) ? d.cats.filter((x) => x !== c.name) : [...d.cats, c.name])}>{c.name}</Chip>)}
                  </div>
                </div>
                <Nav back={() => go(2)}>
                  <button type="button" onClick={() => go(4)} className="px-4 py-3 text-xs font-medium text-slate hover:text-charcoal">Lewati untuk nanti</button>
                  <button onClick={next} className={primary}>Tinjau &amp; Konfirmasi →</button>
                </Nav>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <Head n={4} tag="KONFIRMASI" title="Tinjau & Aktivasi Akun." note="Periksa ringkasan data sebelum akun diaktifkan." />
                <div className="border border-silver bg-white p-5">
                  <div className="mb-4 flex items-center justify-between border-b border-silver pb-3"><span className="text-xs font-bold uppercase tracking-wider">Informasi Pribadi</span><ChangeBtn n={1} /></div>
                  <div className="grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
                    <div><span className="block text-steel">Nama lengkap</span><b>{d.name || "—"}</b></div>
                    <div><span className="block text-steel">Email</span><span className="font-mono">{email}</span></div>
                    <div><span className="block text-steel">WhatsApp / HP</span><span className="font-mono">+62 {fmt(d.phone) || "—"}</span></div>
                    <div><span className="block text-steel">Tanggal lahir · gender</span>{d.birthdate || "—"} · {d.gender || "—"}</div>
                  </div>
                </div>
                <div className="border border-silver bg-white p-5">
                  <div className="mb-4 flex items-center justify-between border-b border-silver pb-3"><span className="text-xs font-bold uppercase tracking-wider">Alamat Utama · {d.label}</span><ChangeBtn n={2} /></div>
                  <p className="text-xs"><b>{rn || "—"}</b> <span className="ml-1 font-mono text-steel">+62 {fmt(rp)}</span></p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">{addrLine(d) || "—"}</p>
                  {d.note && <p className="mt-1 text-[11px] text-steel">Catatan kurir: {d.note}</p>}
                </div>
                <div className="border border-silver bg-white p-5">
                  <div className="mb-4 flex items-center justify-between border-b border-silver pb-3"><span className="text-xs font-bold uppercase tracking-wider">Preferensi Ukuran</span><ChangeBtn n={3} /></div>
                  <p className="text-xs text-slate">Perkiraan: <b className="text-charcoal">{size ?? "belum dihitung"}</b> · Fit: <b className="text-charcoal">{d.fit}</b>{d.cats.length > 0 && <> · Favorit: {d.cats.join(", ")}</>}</p>
                </div>
                <div className="space-y-3.5 border border-silver bg-silver/30 p-5 text-xs">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={d.terms} onChange={(e) => set("terms", e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-charcoal" />
                    <span className="leading-relaxed">Saya menyatakan data di atas benar dan menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi mise. <span className="font-mono text-[10px] text-steel">(Wajib)</span></span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 text-slate">
                    <input type="checkbox" checked={d.marketing} onChange={(e) => set("marketing", e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-charcoal" />
                    <span className="leading-relaxed">Kirimi saya info rilis baru dan penawaran lewat email. <span className="font-mono text-[10px] text-steel">(Opsional)</span></span>
                  </label>
                </div>
                {msg && <p role="alert" className="border-l-[3px] border-charcoal bg-silver/40 px-3 py-2.5 text-xs font-semibold">✦ {msg}</p>}
                <Nav back={() => go(3)}><button disabled={busy || !d.terms} onClick={activate} className={primary}>{busy ? "Memproses…" : "Aktifkan Akun Saya →"}</button></Nav>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}