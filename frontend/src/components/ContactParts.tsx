"use client";
import { useEffect, useState, type FormEvent } from "react";

const input = "h-[42px] w-full border border-[#C8C8C8] bg-[#F8F8F8] px-3.5 text-[13.5px] outline-none placeholder:text-[#6B6B70] focus:border-[#1D1D1F] focus:bg-white";
const label = "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em]";
const chip = (on: boolean) => `border px-3.5 py-2 text-xs font-semibold transition ${on ? "border-[#1D1D1F] bg-[#1D1D1F] text-white" : "border-[#C8C8C8] bg-[#E8E8E8] hover:border-[#1D1D1F]"}`;

export function CopyCard({ n, value, note }: { n: string; value: string; note: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); })}
      className="p-6 text-left transition hover:bg-[#D8D8D8]/60 sm:p-8">
      <span className="flex justify-between text-[10.5px] font-bold tracking-[0.14em] text-[#6B6B70]"><span>{n}</span><span>{done ? "TERSALIN ✓" : "SALIN"}</span></span>
      <span className="mt-2.5 block break-all text-[16.5px] font-extrabold">{value}</span>
      <span className="mt-1 block text-xs text-[#5A5A5E]">{note}</span>
    </button>
  );
}

export function StudioHours() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => {
      const t = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
      const h = t.getHours() + t.getMinutes() / 60, d = t.getDay();
      setOpen((d >= 1 && d <= 5 && h >= 10 && h < 19) || (d === 6 && h >= 11 && h < 17));
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
  if (open === null) return null;
  return <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${open ? "bg-[#1D1D1F] text-white" : "border border-[#C8C8C8] bg-[#E8E8E8] text-[#5A5A5E]"}`}>{open ? "Buka sekarang" : "Tutup"}</span>;
}

const TOPICS = ["Pesanan", "Ukuran & Fit", "Retur & Tukar", "Wholesale", "Media & Kolaborasi"];

// belum ada backend untuk pesan: formulir membuka aplikasi email dengan isi yang sudah terisi
export function ContactForm({ to }: { to: string }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [reply, setReply] = useState("Email");
  const [len, setLen] = useState(0);
  const [sent, setSent] = useState(false);
  const orderTopic = topic === "Pesanan" || topic === "Retur & Tukar";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = [`Topik: ${topic}`, `Nama: ${f.name}`, `Email: ${f.email}`, f.phone && `Telepon: ${f.phone}`, f.order && `No. pesanan: ${f.order}`, `Balas via: ${reply}`, "", f.message].join("\n");
    location.href = `mailto:${to}?subject=${encodeURIComponent(`[${topic}] ${f.subject}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5">
      <div>
        <span className={label}>Topik</span>
        <div className="flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)} className={chip(t === topic)}>{t}</button>)}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="name" className={label}>Nama lengkap *</label><input id="name" name="name" required minLength={2} placeholder="Raka Pratama" className={input} /></div>
        <div><label htmlFor="email" className={label}>Email *</label><input id="email" name="email" type="email" required placeholder="kamu@email.com" className={input} /></div>
        <div><label htmlFor="phone" className={label}>Telepon / WhatsApp <span className="font-normal">(opsional)</span></label><input id="phone" name="phone" type="tel" className={input} /></div>
        <div><label htmlFor="order" className={label}>Nomor pesanan {orderTopic && <span className="ml-1 rounded-full bg-[#1D1D1F] px-1.5 py-0.5 text-[9.5px] text-white">DISARANKAN</span>}</label><input id="order" name="order" className={`${input} ${orderTopic ? "!border-[#1D1D1F]" : ""}`} /></div>
      </div>
      <div><label htmlFor="subject" className={label}>Subjek *</label><input id="subject" name="subject" required minLength={3} placeholder="Ringkasan singkat" className={input} /></div>
      <div>
        <div className="flex justify-between"><label htmlFor="message" className={label}>Pesan *</label><span className="text-[11px] text-[#6B6B70]">{len} / 1000</span></div>
        <textarea id="message" name="message" rows={5} required minLength={10} maxLength={1000} onChange={(e) => setLen(e.target.value.length)} placeholder="Tulis nama produk, ukuran, atau kota tujuan…" className={`${input} h-auto resize-y p-3.5`} />
      </div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className={label}>Balas lewat</span>
          <div className="inline-flex border border-[#C8C8C8] bg-[#E8E8E8] p-0.5">
            {["Email", "WhatsApp"].map((r) => <button key={r} type="button" aria-pressed={reply === r} onClick={() => setReply(r)} className={`px-4 py-1.5 text-xs font-bold ${reply === r ? "bg-[#1D1D1F] text-white" : "text-[#5A5A5E]"}`}>{r}</button>)}
          </div>
        </div>
        <button className="h-[46px] bg-[#1D1D1F] px-8 text-[13px] font-bold text-white hover:bg-black">Kirim pesan →</button>
      </div>
      {sent && <p role="status" className="bg-[#E8E8E8] p-3 text-xs text-[#5A5A5E]">Aplikasi email kamu akan terbuka dengan pesan yang sudah terisi. Tekan kirim di sana. Kalau tidak terbuka, kirim langsung ke <strong className="text-[#1D1D1F]">{to}</strong>.</p>}
    </form>
  );
}

const FAQS = [
  ["Retur", "Berapa lama batas retur atau tukar ukuran?", "Barang yang belum dipakai dan belum dicuci, dengan tag mise masih terpasang, dapat ditukar atau dikembalikan dalam 14 hari setelah diterima. Pilih topik “Retur & Tukar” di formulir dan sertakan nomor pesananmu."],
  ["Ukuran", "Bagaimana potongan pakaian mise?", "Potongan kami boxy dengan bahu turun. Pilih ukuran yang biasa kamu pakai untuk hasil longgar, atau turun satu ukuran untuk tampilan yang lebih pas. Tabel ukuran ada di halaman Shop."],
  ["Produk", "Bagaimana cara merawat pakaian mise?", "Cuci dengan air dingin dan balik bagian dalamnya, pisahkan dari warna terang, hindari pemutih, dan jemur di tempat teduh agar warna dan bahan tetap awet."],
  ["Pesanan", "Bisakah pesanan diubah atau dibatalkan?", "Hubungi kami secepatnya dengan nomor pesananmu. Kami akan cek statusnya dan membantu selama pesanan belum diproses lebih lanjut."],
  ["Pesanan", "Bagaimana bekerja sama atau wholesale?", "Pilih topik “Wholesale” atau “Media & Kolaborasi” di formulir, lalu ceritakan profil toko atau proyekmu."],
];

export function Faq() {
  const cats = ["Semua", ...Array.from(new Set(FAQS.map((f) => f[0])))];
  const [cat, setCat] = useState("Semua");
  const [open, setOpen] = useState<string | null>(FAQS[0][1]);
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">{cats.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} className={chip(c === cat)}>{c}</button>)}</div>
      <div className="divide-y divide-[#C8C8C8] border border-[#C8C8C8] bg-white">
        {FAQS.filter((f) => cat === "Semua" || f[0] === cat).map(([c, q, a]) => {
          const on = open === q;
          return (
            <div key={q}>
              <button aria-expanded={on} onClick={() => setOpen(on ? null : q)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#F7F7F7]">
                <span><span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B6B70]">{c}</span><span className="text-[14.5px] font-bold leading-snug">{q}</span></span>
                <span className={`text-xl font-light transition-transform ${on ? "rotate-45" : ""}`}>+</span>
              </button>
              <div className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="px-6 pb-5 text-[13px] leading-relaxed text-[#5A5A5E]">{a}</p></div></div>
            </div>
          );
        })}
      </div>
    </>
  );
}