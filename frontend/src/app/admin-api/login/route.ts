import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const res = await fetch(`${process.env.API_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: await req.text(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json({ message: data.errors?.email?.[0] ?? data.message ?? "Login gagal." }, { status: res.status });
  }
  const out = NextResponse.json({ name: data.name });
  // token hanya disimpan di cookie httpOnly, tidak bisa dibaca JavaScript browser
  out.cookies.set("mise_admin", data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return out;
}