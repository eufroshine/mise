import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Meneruskan request admin ke Laravel dengan menyisipkan token dari cookie.
async function forward(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const token = (await cookies()).get("mise_admin")?.value;
  if (!token) return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });

  const { path } = await ctx.params;
  const headers = new Headers({ Authorization: `Bearer ${token}`, Accept: "application/json" });
  const type = req.headers.get("content-type");
  if (type) headers.set("content-type", type);
  const hasBody = req.method !== "GET" && req.method !== "HEAD";

  const res = await fetch(`${process.env.API_URL}/api/admin/${path.join("/")}${new URL(req.url).search}`, {
    method: req.method,
    headers,
    body: hasBody ? req.body : undefined,
    ...(hasBody ? { duplex: "half" } : {}),
  } as RequestInit);

  return new NextResponse(res.body, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") ?? "application/json" },
  });
}

export { forward as GET, forward as POST, forward as DELETE };