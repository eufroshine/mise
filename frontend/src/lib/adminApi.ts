export async function adminFetch(path: string, init?: RequestInit) {
  const res = await fetch(`/admin-api/${path}`, init);
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Sesi berakhir");
  }
  return res;
}

export async function errorMessage(res: Response): Promise<string> {
  try {
    const d = await res.json();
    const first = d.errors ? (Object.values(d.errors).flat()[0] as string) : undefined;
    return first ?? d.message ?? "Terjadi kesalahan.";
  } catch {
    return "Terjadi kesalahan.";
  }
}