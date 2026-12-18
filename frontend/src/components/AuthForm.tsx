"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const NOTICE: Record<string, string> = {
  google: "Login dengan Google gagal. Coba lagi.",
  admin: "Ini akun admin. Gunakan halaman login admin.",
};

const label = "mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate";
const input = "h-11 w-full border border-silver bg-offwhite px-3 text-sm outline-none transition focus:border-charcoal focus:bg-white";

export default function AuthForm({ portal = "member", mode: initialMode, error }: { portal?: "member" | "admin"; mode: "login" | "register"; error?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const admin = portal === "admin";
  const isLogin = admin || mode === "login";
  const [msg, setMsg] = useState((error && NOTICE[error]) || "");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  // pindah Masuk/Daftar tanpa memuat ulang halaman, jadi panel kiri tetap dan hanya kartu yang beranimasi
  function switchMode(m: "login" | "register", url: string) {
    if (m === mode) return;
    setMode(m);
    setMsg("");
    window.history.replaceState(null, "", url);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(admin ? "/admin-api/login" : `/account-api/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (res.ok) {
        router.push(admin ? "/admin" : mode === "register" ? "/onboarding" : "/account");
        router.refresh();
        return;
      }
      setMsg((await res.json()).message ?? "Gagal.");
    } catch {
      setMsg("Tidak bisa terhubung ke server.");
    }
    setBusy(false);
  }

  const copy = admin
    ? ["OPS CONSOLE", "Admin Studio.", "Akses khusus pengelola toko untuk katalog, stok, dan pesanan."]
    : isLogin
      ? ["KOMUNITAS MISE", "Selamat Datang.", "Masuk untuk melihat riwayat pesanan dan checkout lebih cepat."]
      : ["KEANGGOTAAN BARU", "Gabung ke mise.", "Buat akun untuk menyimpan data pengiriman dan melacak pesananmu."];

  return (
    <main className="grid min-h-screen lg:grid-cols-[48%_52%]">
      {/* ===== Panel editorial ===== */}
      <section
        className="relative flex min-h-[260px] select-none flex-col justify-between overflow-hidden p-6 text-offwhite lg:min-h-screen lg:p-11"
        style={{ background: "linear-gradient(155deg,#454b59 0%,#20232c 55%,#14161b 100%)" }}
      >
        {/* taruh foto di public/hero.jpg; tanpa foto, gradasi di atas yang tampil */}
        <div className="absolute inset-0 opacity-70 grayscale" style={{ background: "url(/hero.jpg) center / cover" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(20,22,27,.5),rgba(20,22,27,.2) 45%,rgba(20,22,27,.92))" }} />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(to right,rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.05) 1px,transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />
        <div className="relative flex items-center justify-between">
          <Link href="/" className="text-3xl font-extrabold leading-none tracking-tighter">mise</Link>
          <div className="flex items-center gap-4">
            <span className="border border-offwhite/30 bg-charcoal/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-silver">
              {admin ? "Admin Studio" : "Member Portal"}
            </span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.2" aria-hidden>
              <path d="M12 1C12.4 7.5 16.5 11.6 23 12C16.5 12.4 12.4 16.5 12 23C11.6 16.5 7.5 12.4 1 12C7.5 11.6 11.6 7.5 12 1Z" />
            </svg>
          </div>
        </div>
        <div className="absolute right-7 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-3.5 lg:flex" aria-hidden>
          <span className="h-20 w-px bg-offwhite/35" />
          <span className="rotate-180 text-[10px] font-semibold uppercase tracking-[0.24em] text-silver [writing-mode:vertical-rl]">EST. 2026</span>
          <span className="h-20 w-px bg-offwhite/35" />
        </div>
        <div className="relative max-w-md">
          <p className="mb-3.5 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-silver">
            <span className="h-px w-6 bg-offwhite/80" />Wear Better. Live Bolder.
          </p>
          <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-extrabold leading-[1.08] tracking-tight">Minimal Outfit,<br />Maximum Impact.</h2>
          <p className="mt-3.5 hidden text-sm leading-relaxed text-cool lg:block">
            Siluet arsitektural dalam palet monokrom. Masuk untuk mengelola pesanan, melacak pengiriman, atau mengakses studio.
          </p>
          <p className="mt-7 hidden items-center justify-between border-t border-offwhite/15 pt-4 text-[11px] font-semibold uppercase tracking-widest text-silver lg:flex">
            <span>01 / 03 — Akses studio &amp; member</span><span>✦ IDR Storefront</span>
          </p>
        </div>
      </section>

      {/* ===== Panel autentikasi ===== */}
      <section className="flex min-h-screen flex-col justify-between px-5 py-7 lg:px-11">
        <header className="flex flex-wrap items-center justify-between gap-3.5">
          <Link href="/" className="border border-silver bg-white px-3 py-2 text-[12.5px] font-semibold text-slate transition hover:border-charcoal hover:text-charcoal">← Kembali ke toko</Link>
        </header>

        <div className="mx-auto my-7 w-full max-w-[430px] border border-silver bg-white px-6 py-8 sm:px-8">
          <div key={mode} className="auth-swap">
          <p className="mb-2.5 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-steel">
            <span className="h-0.5 w-5 bg-charcoal" />{copy[0]}
          </p>
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight">{copy[1]}</h1>
          <p className="mb-6 mt-1.5 text-[13px] leading-relaxed text-steel">{copy[2]}</p>
          </div>

          {!admin && (
            <div className="mb-6 grid grid-cols-2 border-b border-silver">
              {([["Masuk", "/login", "login"], ["Daftar", "/register", "register"]] as const).map(([l, h, m]) => (
                <button type="button" key={m} onClick={() => switchMode(m, h)} className={`-mb-px border-b-2 py-2.5 text-center text-[13px] transition ${mode === m ? "border-charcoal font-bold text-charcoal" : "border-transparent font-semibold text-steel hover:text-charcoal"}`}>{l}</button>
              ))}
            </div>
          )}

          {msg && <p role="alert" className="mb-4 border-l-[3px] border-charcoal bg-offwhite px-3 py-2.5 text-xs font-semibold">✦ {msg}</p>}

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <div className="auth-swap"><label className={label} htmlFor="name">Nama lengkap</label><input id="name" name="name" required autoComplete="name" placeholder="mis. Dimas Anggara" className={input} /></div>
            )}
            <div><label className={label} htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder={admin ? "admin@domainmu.com" : "kamu@email.com"} className={input} /></div>
            <div>
              <label className={label} htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" name="password" type={show ? "text" : "password"} required minLength={isLogin ? undefined : 8} autoComplete={isLogin ? "current-password" : "new-password"} placeholder={isLogin ? "••••••••" : "Min. 8 karakter"} className={`${input} pr-20`} />
                <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 w-20 text-xs font-semibold text-steel hover:text-charcoal">{show ? "Sembunyikan" : "Tampilkan"}</button>
              </div>
            </div>
            <button disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 bg-charcoal text-[13px] font-bold text-offwhite transition hover:bg-black disabled:opacity-65">
              {busy ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-offwhite/30 border-t-offwhite" />Memproses…</> : <>{admin ? "Masuk Admin Studio" : isLogin ? "Masuk" : "Buat Akun"} →</>}
            </button>
          </form>

          {!admin && (
            <>
              <p className="my-5 flex items-center gap-3 text-[10.5px] font-bold tracking-[0.14em] text-steel"><span className="h-px flex-1 bg-silver" />ATAU<span className="h-px flex-1 bg-silver" /></p>
              <a href="/api/auth/google" className="flex h-10 w-full items-center justify-center gap-2 border border-silver bg-white text-[12.5px] font-semibold transition hover:border-charcoal hover:bg-offwhite">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.66 4.04-5.27 4.04-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 3.86 14.69 3 12.17 3 7.1 3 3 7.13 3 12.25s4.1 9.25 9.17 9.25c5.29 0 8.8-3.72 8.8-8.96 0-.6-.07-1.06-.15-1.44z" /></svg>
                Lanjut dengan Google
              </a>
            </>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-silver pt-4 text-[11.5px] text-steel">
          <p>© 2026 mise. All rights reserved.</p>
          <p>Privacy Policy | Terms of Service</p>
        </footer>
      </section>
    </main>
  );
}