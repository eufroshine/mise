<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\{Order, OrderItem, Product, ProductImage, ProductVariant, User};
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\{DB, Hash, Storage};
use Illuminate\Validation\{Rule, ValidationException};

class AdminController extends Controller
{
    private const CATEGORIES = ['tshirt', 'hoodie', 'jacket', 'pants', 'accessories'];
    private const CHARTS = [
        'top' => ['Lebar dada', 'Panjang', 'Bahu'],
        'bottom' => ['Lingkar pinggang', 'Lingkar pinggul', 'Panjang'],
    ];

    public function login(Request $r)
    {
        $d = $r->validate(['email' => 'required|email', 'password' => 'required']);
        $user = User::where('email', $d['email'])->first();
        if (! $user || ! $user->is_admin || ! Hash::check($d['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'Email atau password salah.']);
        }
        return ['token' => $user->createToken('admin')->plainTextToken, 'name' => $user->name];
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()->delete();
        return response()->noContent();
    }

    public function products()
    {
        return Product::withSold()->latest('id')->get(); // termasuk draft dan arsip
    }

    public function orders()
    {
        return Order::with('items')->latest()->limit(100)->get();
    }

    public function customers()
    {
        $paid = fn ($q) => $q->whereColumn('orders.user_id', 'users.id')->where('status', 'paid');
        return User::where('is_admin', false)
            ->select('users.id', 'users.name', 'users.email', 'users.created_at')
            ->selectSub($paid(Order::query())->selectRaw('count(*)'), 'orders_count')
            ->selectSub($paid(Order::query())->selectRaw('coalesce(sum(total), 0)'), 'spend')
            ->latest()->limit(200)->get();
    }

    // body JSON: data produk + daftar varian lengkap (yang tidak dikirim akan dihapus)
    public function saveProduct(Request $r, ?Product $product = null)
    {
        $d = $r->validate([
            'name' => 'required|string|max:255',
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'description' => 'required|string|max:1000',
            'price' => 'required|integer|min:0',
            'compare_at_price' => 'nullable|integer|gt:price',
            'material' => 'nullable|string|max:120',
            'gsm' => 'nullable|integer|min:50|max:1000',
            'fit' => 'nullable|string|max:60',
            'care' => 'nullable|string|max:500',
            'status' => ['required', Rule::in(['draft', 'active', 'archived'])],
            'weight_grams' => 'required|integer|min:1|max:50000',
            'size_chart' => 'nullable|array',
            'size_chart.type' => ['required_with:size_chart', Rule::in(array_keys(self::CHARTS))],
            'size_chart.rows' => 'nullable|array|max:15',
            'size_chart.rows.*.size' => 'required|string|max:12',
            'size_chart.rows.*.values' => 'required|array|size:3',
            'size_chart.rows.*.values.*' => 'nullable|numeric|min:0|max:500',
            'variants' => 'required|array|min:1|max:100',
            'variants.*.id' => 'nullable|integer',
            'variants.*.size' => 'nullable|string|max:12',
            'variants.*.color_name' => 'nullable|string|max:30',
            'variants.*.color_hex' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'variants.*.sku' => 'nullable|string|max:40',
            'variants.*.stock' => 'required|integer|min:0',
        ]);

        $skus = collect($d['variants'])->pluck('sku')->filter();
        if ($skus->count() !== $skus->unique()->count()
            || ProductVariant::whereIn('sku', $skus)->where('product_id', '!=', $product->id ?? 0)->exists()) {
            throw ValidationException::withMessages(['variants' => 'SKU harus unik.']);
        }
        $variants = Arr::pull($d, 'variants');
        if (! empty($d['size_chart'])) {
            $d['size_chart']['columns'] = self::CHARTS[$d['size_chart']['type']];
        }
        if ($d['status'] === 'active' && ! $product?->published_at) {
            $d['published_at'] = now(); // dipakai untuk badge New
        }

        return DB::transaction(function () use ($d, $variants, $product) {
            $product = $product ? tap($product)->update($d) : Product::create($d);
            $keep = [];
            foreach ($variants as $v) {
                $row = isset($v['id']) ? $product->variants()->find($v['id']) : null;
                $row ??= $product->variants()->make();
                $row->fill([
                    'size' => $v['size'] ?? null,
                    'color_name' => $v['color_name'] ?? null,
                    'color_hex' => isset($v['color_hex']) ? strtolower($v['color_hex']) : null,
                    'sku' => $v['sku'] ?? null,
                    'stock' => $v['stock'],
                ])->save();
                $keep[] = $row->id;
            }
            $product->variants()->whereNotIn('id', $keep)->delete();
            // foto milik warna yang sudah dihapus dipindah ke foto umum
            $colors = collect($variants)->pluck('color_name')->filter()->unique()->all();
            $product->images()->whereNotNull('color_name')->whereNotIn('color_name', $colors)->update(['color_name' => null]);
            return $product->fresh();
        });
    }

    // sudah pernah dibeli: diarsipkan saja supaya riwayat order tetap utuh
    public function deleteProduct(Product $product)
    {
        if (OrderItem::where('product_id', $product->id)->exists()) {
            $product->update(['status' => 'archived']);
            return response()->json(['archived' => true]);
        }
        $product->images->each->delete();
        $product->delete();
        return response()->json(['archived' => false]);
    }

    // rasio dan resolusi bebas (1:1 hanya saran); format JPG, PNG, WebP; maks. 5 MB
    public function addImage(Request $r, Product $product)
    {
        $r->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'color' => 'nullable|string|max:30',
        ], [
            'image.required' => 'Pilih file foto terlebih dahulu.',
            'image.image' => 'File harus berupa gambar.',
            'image.mimes' => 'Foto harus berformat JPG, PNG, atau WebP.',
            'image.max' => 'Ukuran foto maksimal 5 MB.',
            'image.uploaded' => 'Upload gagal. Ukuran file mungkin melebihi batas server.',
        ]);
        $color = $r->input('color');
        if ($color && ! $product->variants->contains('color_name', $color)) {
            throw ValidationException::withMessages(['color' => 'Warna itu belum ada di varian produk.']);
        }
        $group = $product->images->where('color_name', $color);
        if ($group->count() >= 6) {
            throw ValidationException::withMessages(['image' => 'Maksimal 6 foto per grup.']);
        }
        $product->images()->create([
            'path' => Storage::disk('s3')->putFile('products', $r->file('image')),
            'color_name' => $color,
            'position' => ($product->images->max('position') ?? -1) + 1,
            'is_main' => $product->images->isEmpty(),
        ]);
        return $product->fresh()->images;
    }

    // order = daftar id foto berurutan, main = id foto utama (opsional)
    public function orderImages(Request $r, Product $product)
    {
        $d = $r->validate(['order' => 'array', 'order.*' => 'integer', 'main' => 'nullable|integer']);
        foreach (array_values($d['order'] ?? []) as $pos => $id) {
            $product->images()->whereKey($id)->update(['position' => $pos]);
        }
        if (! empty($d['main'])) {
            $product->images()->update(['is_main' => false]);
            $product->images()->whereKey($d['main'])->update(['is_main' => true]);
        }
        return $product->fresh()->images;
    }

    public function deleteImage(ProductImage $image)
    {
        $product = $image->product;
        $wasMain = $image->is_main;
        $image->delete();
        if ($wasMain) {
            $product->images()->first()?->update(['is_main' => true]);
        }
        return $product->fresh()->images;
    }

    // admin hanya mengubah status kirim; status bayar hanya dari webhook Midtrans
    public function ship(Request $r, Order $order)
    {
        abort_unless($order->status === 'paid', 422, 'Pesanan belum dibayar.');
        $order->update($r->validate(['shipping_status' => ['required', Rule::in(['processing', 'shipped', 'done'])]]));
        return $order->fresh('items');
    }
}