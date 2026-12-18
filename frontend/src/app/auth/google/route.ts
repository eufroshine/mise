import { NextResponse } from "next/server";
import { withSession } from "@/lib/session";

// Tujuan akhir redirect Google: tukar kode sekali pakai dengan token, simpan di cookie.
export async function GET(req: Request) {
  const fail = () => NextResponse.redirect(new URL("/login?error=google", req.url));
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return fail();

  const res = await fetch(`${process.env.API_URL}/api/auth/exchange`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ code }),
  }).catch(() => null);
  if (!res?.ok) return fail();

  const { token } = await res.json();
  return withSession(NextResponse.redirect(new URL("/onboarding", req.url)), token);
}