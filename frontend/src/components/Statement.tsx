"use client";
import { usePin } from "@/lib/usePin";

const words = "More than just clothes. Gaya hidup, pernyataan, dan bagian dari dirimu.".split(" ");

export default function Statement() {
  const ref = usePin<HTMLElement>();
  return (
    <section id="about" ref={ref} className="pin h-[260vh]">
      <div className="stick sticky top-0 flex h-screen items-center overflow-hidden bg-slate text-offwhite">
        <div className="hero-bg absolute inset-0 opacity-40" style={{ transform: "scale(calc(1.25 - var(--p) * .25))" }} />
        <p className="relative mx-auto max-w-5xl px-6 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
          {words.map((w, i) => (
            <span key={i} className="word" style={{ opacity: `clamp(0.15, calc(var(--p) * ${words.length * 1.15} - ${i}), 1)` }}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}