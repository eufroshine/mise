import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/session";

// Hanya endpoint ini yang boleh dilewati. Token dipasang jika ada (checkout boleh tanpa login).
const ALLOWED = new Set(["me", "me/orders", "me/profile", "me/onboarding", "checkout"]);

async function forward(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const path = (await ctx.params).path.join("/");
  if (!ALLOWED.has(path)) return NextResponse.json({ message: "Not found." }, { status: 404 });

  const headers = new Headers({ Accept: "application/json" });
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const type = req.headers.get("content-type");
  if (type) headers.set("content-type", type);

  const res = await fetch(`${process.env.API_URL}/api/${path}`, {
    method: req.method,
    headers,
    body: req.method === "GET" ? undefined : await req.text(),
  });
  return new NextResponse(res.body, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") ?? "application/json" },
  });
}

export { forward as GET, forward as POST };