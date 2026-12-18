<?php
namespace App\Services;

use App\Models\{Order, Product, ProductVariant};
use Illuminate\Support\Facades\{DB, Http};
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function checkout(array $data): string
    {
        $order = DB::transaction(function () use ($data) {
            $order = Order::create([
                'code' => 'ORD-'.Str::ulid(),
                'user_id' => $data['user_id'] ?? null,
                'name' => $data['name'],
                'email' => $data['email'],
                'address' => $data['address'],
                'total' => 0,
            ]);
            $total = 0;
            foreach (collect($data['items'])->sortBy('id') as $item) {
                $product = Product::where('status', 'active')->find($item['id']);
                if (! $product) {
                    throw ValidationException::withMessages(['items' => 'Ada produk yang sudah tidak dijual.']);
                }
                // stok dikunci per varian (ukuran + warna) lalu dikurangi sebagai reservasi
                $v = ProductVariant::where('product_id', $product->id)
                    ->where('size', $item['size'] ?? null)->where('color_name', $item['color'] ?? null)
                    ->lockForUpdate()->first();
                if (! $v) {
                    throw ValidationException::withMessages(['items' => "Pilih ukuran dan warna untuk {$product->name}."]);
                }
                if ($v->stock < $item['qty']) {
                    throw ValidationException::withMessages(['items' => "Stok {$product->name} tidak cukup."]);
                }
                $v->decrement('stock', $item['qty']);
                $order->items()->create([
                    'product_id' => $product->id, 'variant_id' => $v->id, 'name' => $product->name,
                    'price' => $product->price, 'qty' => $item['qty'],
                    'size' => $v->size, 'color' => $v->color_name, 'color_hex' => $v->color_hex,
                ]);
                $total += $product->price * $item['qty'];
            }
            $order->update(['total' => $total]);
            return $order;
        });

        try {
            return Http::withBasicAuth(config('midtrans.server_key'), '')
                ->acceptJson()
                ->post(config('midtrans.snap_url'), [
                    'transaction_details' => ['order_id' => $order->code, 'gross_amount' => $order->total],
                    'customer_details' => ['first_name' => $order->name, 'email' => $order->email],
                    'expiry' => ['unit' => 'minutes', 'duration' => 60],
                    'page_expiry' => ['unit' => 'minutes', 'duration' => 60],
                    'callbacks' => ['finish' => config('midtrans.finish_url')],
                ])->throw()->json('redirect_url');
        } catch (\Throwable $e) {
            $this->release($order, 'failed');
            throw $e;
        }
    }

    // stok dikembalikan sekali saja: hanya order yang masih pending yang diproses
    public function release(Order $order, string $status): void
    {
        DB::transaction(function () use ($order, $status) {
            $order = Order::lockForUpdate()->find($order->id);
            if ($order->status !== 'pending') {
                return;
            }
            foreach ($order->items as $item) {
                if ($item->variant_id) {
                    ProductVariant::whereKey($item->variant_id)->increment('stock', $item->qty);
                }
            }
            $order->update(['status' => $status]);
        });
    }
}