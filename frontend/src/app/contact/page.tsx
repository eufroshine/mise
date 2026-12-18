import { Plus_Jakarta_Sans } from "next/font/google";
import { CopyCard, ContactForm, Faq, StudioHours } from "@/components/ContactParts";

export const metadata = { title: "Contact | mise" };

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

// GANTI dengan data toko yang sebenarnya sebelum dipublikasikan
const CONTACT = {
  email: "hello@mise.example",
  whatsapp: "+62 812-0000-0000",
  response: "< 24 Jam",
  city: "Jakarta Selatan, ID",
  address: "Jl. Contoh No. 1, Jakarta Selatan",
  hours: [["Senin – Jumat", "10:00 – 19:00 WIB"], ["Sabtu", "11:00 – 17:00 WIB"], ["Minggu", "Tutup"]],
};

const eyebrow = "flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] before:h-px before:w-6 before:bg-current";

export default function Contact() {
  return (
    <main className={`${font.className} bg-[#E8E8E8] text-[#1D1D1F]`}>
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(125deg,#565A5F 0%,#43464A 50%,#34373A 100%)" }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 460" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <polygon points="780,0 1440,0 1440,460 610,460" fill="#fff" opacity="0.07" />
          <polygon points="940,0 1440,0 1440,310 1080,460 760,460" fill="#000" opacity="0.18" />
          <polygon points="1140,0 1440,0 1440,460 1010,460" fill="#1D1D1F" opacity="0.26" />
          <line x1="780" y1="0" x2="610" y2="460" stroke="#fff" strokeOpacity="0.14" />
        </svg>
        <div className="relative mx-auto max-w-7xl px-6 py-16 text-white sm:py-24">
          <p className={`${eyebrow} text-[#E8E8E8]/90`}>Hubungi studio</p>
          <h1 className="mt-4 text-[clamp(2.65rem,5.4vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">Contact.</h1>
          <p className="mt-5 max-w-lg text-[#E0E2E5]">Pesanan, saran ukuran, wholesale, atau media. Tim kami membalas dalam satu hari kerja.</p>
        </div>
      </section>

      <section className="border-b border-[#C8C8C8]">
        <div className="mx-auto grid max-w-7xl sm:grid-cols-2 lg:grid-cols-4 [&>*]:border-b [&>*]:border-[#C8C8C8] lg:[&>*]:border-b-0 lg:[&>*:not(:last-child)]:border-r">
          <CopyCard n="01 / EMAIL" value={CONTACT.email} note="Ketuk untuk menyalin" />
          <CopyCard n="02 / WHATSAPP" value={CONTACT.whatsapp} note="Senin – Sabtu, 09:00 – 18:00 WIB" />
          <div className="p-6 sm:p-8"><p className="text-[10.5px] font-bold tracking-[0.14em] text-[#6B6B70]">03 / WAKTU BALAS</p><p className="mt-2.5 text-[16.5px] font-extrabold">{CONTACT.response}</p><p className="mt-1 text-xs text-[#5A5A5E]">Rata-rata di hari kerja</p></div>
          <div className="p-6 sm:p-8"><p className="text-[10.5px] font-bold tracking-[0.14em] text-[#6B6B70]">04 / STUDIO</p><p className="mt-2.5 text-[16.5px] font-extrabold">{CONTACT.city}</p><p className="mt-1 text-xs text-[#5A5A5E]">Kunjungan dengan janji temu</p></div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <section className="border border-[#C8C8C8] bg-white p-6 sm:p-9 lg:col-span-7">
          <div className="border-b border-[#C8C8C8] pb-6">
            <p className={`${eyebrow} text-[#5A5A5E]`}>Kirim pesan</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Mulai percakapan.</h2>
          </div>
          <ContactForm to={CONTACT.email} />
        </section>

        <aside className="space-y-6 lg:col-span-5">
          <div className="border border-[#C8C8C8] bg-white">
            <svg viewBox="0 0 460 288" className="block w-full border-b border-[#C8C8C8]" role="img" aria-label="Ilustrasi peta lokasi studio">
              <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#B5B5B8" /></pattern></defs>
              <rect width="460" height="288" fill="#DEDEDE" />
              <polygon points="18,18 158,18 142,102 18,116" fill="url(#hatch)" />
              <polygon points="184,18 334,18 318,96 168,108" fill="url(#hatch)" />
              <polygon points="326,130 442,146 442,268 312,268" fill="url(#hatch)" />
              <polygon points="154,138 308,128 294,268 138,268" fill="#EAEAEA" stroke="#1D1D1F" />
              <path d="M0 128 L460 116" stroke="#fff" strokeWidth="14" />
              <path d="M168 0 L132 288" stroke="#fff" strokeWidth="10" />
              <rect x="200" y="156" width="58" height="44" fill="#1D1D1F" />
              <circle cx="229" cy="152" r="11" fill="#fff" stroke="#1D1D1F" strokeWidth="2" /><circle cx="229" cy="152" r="3.5" fill="#1D1D1F" />
              <rect x="248" y="138" width="84" height="22" fill="#1D1D1F" /><text x="290" y="153" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">mise Studio</text>
            </svg>
            <div className="p-6">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#6B6B70]">STUDIO SHOWROOM</p>
              <h3 className="mt-1 text-[17px] font-extrabold">{CONTACT.city}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5A5A5E]">{CONTACT.address}</p>
              <div className="mt-6 border-t border-[#C8C8C8] pt-5">
                <div className="mb-3 flex items-center justify-between"><p className="text-[10.5px] font-bold tracking-[0.14em] text-[#6B6B70]">JAM STUDIO (WIB)</p><StudioHours /></div>
                {CONTACT.hours.map(([d, h]) => (
                  <p key={d} className="flex justify-between border-b border-[#C8C8C8] py-1.5 text-[12.5px] last:border-0"><span className="text-[#5A5A5E]">{d}</span><span className="font-bold">{h}</span></p>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section id="faq" className="border-t border-[#C8C8C8] py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className={`${eyebrow} text-[#5A5A5E]`}>Pusat bantuan</p>
            <h2 className="mt-3.5 text-[clamp(2rem,3.2vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.035em]">Jawaban singkat.</h2>
            <p className="mt-3.5 max-w-xs text-[13.5px] leading-relaxed text-[#5A5A5E]">Beberapa pertanyaan yang sering masuk, sebelum kamu menghubungi kami.</p>
          </div>
          <div className="lg:col-span-8"><Faq /></div>
        </div>
      </section>
    </main>
  );
}