"use client";
import Link from "next/link";
import { usePin } from "@/lib/usePin";

export default function Hero() {
  const ref = usePin<HTMLElement>();
  return (
    <section ref={ref} className="pin h-[240vh]">
      <div className="stick sticky top-0 h-screen overflow-hidden bg-charcoal text-offwhite">
        {/* foto + zoom pelan mengikuti scroll */}
        <div className="hero-photo absolute inset-0" style={{ transform: "scale(calc(1 + var(--p) * .2))", transformOrigin: "70% 50%" }} />
        {/* gradasi tipis agar navbar dan teks tetap terbaca di atas foto */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg,rgba(32,35,44,.4) 0%,transparent 28%),linear-gradient(90deg,rgba(32,35,44,.35) 0%,transparent 55%)" }}
        />
        {/* menggelap saat di-scroll */}
        <div className="absolute inset-0 bg-charcoal" style={{ opacity: "calc(var(--p) * .9)" }} />
        <div
          className="absolute bottom-0 left-0 whitespace-nowrap text-[28vw] font-extrabold leading-none text-offwhite/[0.06]"
          style={{ transform: "translateX(calc(var(--p) * -40vw))" }}
        >
          mise mise mise
        </div>

        {/* teks naik dan memudar mengikuti scroll */}
        <div
          className="relative flex h-full flex-col justify-center px-6 pb-36 pt-28 md:px-12"
          style={{ transform: "translateY(calc(var(--p) * -120px))", opacity: "calc(1 - var(--p) * 1.6)" }}
        >
          <p className="flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-silver">
            <span className="h-px w-12 bg-silver" />Minimal outfit. Maximum impact.
          </p>
          <h1 className="mt-5 text-[clamp(5rem,min(15vw,26vh),13rem)] font-extrabold leading-[0.85] tracking-tighter">mise</h1>
          <p className="mt-4 text-3xl font-bold text-silver md:text-5xl">Wear Better.<br />Live Bolder.</p>
          <Link href="/shop" className="mt-9 inline-flex w-fit items-center gap-3 bg-offwhite px-7 py-4 font-semibold text-charcoal transition hover:bg-silver">
            Shop Now <span>→</span>
          </Link>
        </div>
        <p className="absolute bottom-10 right-6 text-xs tracking-[0.3em] text-silver [writing-mode:vertical-rl]" style={{ opacity: "calc(1 - var(--p) * 3)" }}>
          EST. 2026
        </p>
      </div>
    </section>
  );
}