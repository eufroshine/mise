import { NextResponse } from "next/server";

export const COOKIE = "mise_session";

// token hanya disimpan di cookie httpOnly, tidak bisa dibaca JavaScript browser
export function withSession(res: NextResponse, token: string) {
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function authenticate(path: "login" | "register", req: Request) {
  const res = await fetch(`${process.env.API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: await req.text(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const first = data.errors ? (Object.values(data.errors).flat()[0] as string) : undefined;
    return NextResponse.json({ message: first ?? data.message ?? "Gagal." }, { status: res.status });
  }
  return withSession(NextResponse.json({ name: data.name }), data.token);
}