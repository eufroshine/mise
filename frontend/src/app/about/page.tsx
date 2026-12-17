export const metadata = { title: "About | mise" };

export default function About() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-24">
      <span className="block h-px w-10 bg-charcoal" />
      <h1 className="mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight md:text-8xl">
        Minimal outfit.<br />Maximum impact.
      </h1>
      <div className="mt-16 grid gap-10 text-lg text-slate md:grid-cols-2">
        <p>mise membuat pakaian dengan potongan sederhana dan palet netral, dirancang supaya mudah dipadukan dan nyaman dipakai setiap hari.</p>
        <p>Kami percaya gaya yang kuat tidak perlu ramai. Bahan yang baik, siluet yang bersih, dan detail yang tepat sudah cukup.</p>
      </div>
    </main>
  );
}