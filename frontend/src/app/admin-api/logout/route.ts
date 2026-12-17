import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const token = (await cookies()).get("mise_admin")?.value;
  if (token) {
    await fetch(`${process.env.API_URL}/api/admin/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    }).catch(() => {});
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("mise_admin");
  return res;
}