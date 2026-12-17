# AGENTS.md (Mise)

Toko online produk fisik (project pribadi). Bahasa UI: Indonesia.

## Stack
- backend/: Laravel 13, PHP 8.3+, API saja. PostgreSQL di Supabase (session pooler).
- frontend/: Next.js 16 App Router, TypeScript, Tailwind, Zustand.
- Pembayaran: Midtrans Snap (sandbox). Email: Resend via queue.

## Perintah
- Backend: `php artisan serve`, `queue:work`, `schedule:work`, `test`
- Frontend: `npm run dev`, `npm run build`, `npm run lint`

## Aturan wajib
1. Uang disimpan sebagai integer rupiah. Jangan float.
2. Harga dan total selalu dihitung di server. Jangan percaya nilai dari client.
3. Perubahan stok harus dalam DB transaction + `lockForUpdate`.
4. Status order hanya diubah oleh backend (webhook terverifikasi), bukan redirect browser.
5. Webhook harus idempotent: cek signature dan nominal.
6. `order_items` menyimpan salinan nama dan harga.
7. Skema DB hanya lewat migration. Jangan edit dari dashboard Supabase.
8. Supabase hanya database (dan Storage nanti). Data API dimatikan.
9. Jangan commit `.env` atau secret. Secret tidak boleh memakai prefix `NEXT_PUBLIC_`.

## Konvensi
- Logika bisnis di `app/Services`, controller tipis, validasi di server.
- TypeScript strict, Server Component secara default.
- Setiap perubahan checkout/pembayaran wajib punya test Pest (Http::fake untuk Midtrans).

## Status order
pending -> paid | expired | failed. `review` = dibayar setelah expired, cek manual.

## Belum dibuat (urut prioritas)
1. Test checkout dan webhook
2. Auth (Sanctum) dan riwayat order
3. Admin (Filament)
4. Kategori, varian, gambar (Supabase Storage)
5. Ongkir (Biteship/RajaOngkir)

Kerjakan satu fitur per perubahan. Tanya dulu sebelum menambah dependency.
