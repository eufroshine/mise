export const metadata = { title: "Contact | mise" };

// ganti dengan kontak toko yang sebenarnya
const EMAIL = "hello@mise.example";
const INSTAGRAM = "@mise";

export default function Contact() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-24">
      <span className="block h-px w-10 bg-charcoal" />
      <h1 className="mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight md:text-8xl">Contact</h1>
      <dl className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <dt className="text-sm uppercase tracking-[0.2em] text-steel">Email</dt>
          <dd className="mt-2 text-2xl font-semibold">{EMAIL}</dd>
        </div>
        <div>
          <dt className="text-sm uppercase tracking-[0.2em] text-steel">Instagram</dt>
          <dd className="mt-2 text-2xl font-semibold">{INSTAGRAM}</dd>
        </div>
      </dl>
      <a href={`mailto:${EMAIL}`} className="mt-12 inline-flex bg-charcoal px-7 py-4 font-semibold text-offwhite transition hover:bg-slate">
        Kirim email →
      </a>
    </main>
  );
}