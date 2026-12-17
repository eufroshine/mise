<?php
namespace App\Services;

use App\Models\{Order, Product};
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
            // urut id agar tidak deadlock
            foreach (collect($data['items'])->sortBy('id') as $item) {
                $p = Product::lockForUpdate()->findOrFail($item['id']);
                if ($p->stock < $item['qty']) {
                    throw ValidationException::withMessages(['items' => "Stok {$p->name} tidak cukup."]);
                }
                $size = $item['size'] ?? null;
                $color = collect($p->colors ?? [])->firstWhere('name', $item['color'] ?? null);
                if (($p->sizes && ! in_array($size, $p->sizes, true)) || ($p->colors && ! $color)) {
                    throw ValidationException::withMessages(['items' => "Pilih ukuran dan warna untuk {$p->name}."]);
                }
                $p->decrement('stock', $item['qty']);
                $order->items()->create([
                    'product_id' => $p->id, 'name' => $p->name, 'price' => $p->price, 'qty' => $item['qty'],
                    'size' => $p->sizes ? $size : null, 'color' => $color['name'] ?? null, 'color_hex' => $color['hex'] ?? null,
                ]);
                $total += $p->price * $item['qty'];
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

    public function release(Order $order, string $status): void
    {
        DB::transaction(function () use ($order, $status) {
            $order = Order::lockForUpdate()->find($order->id);
            if ($order->status !== 'pending') {
                return;
            }
            foreach ($order->items as $item) {
                Product::whereKey($item->product_id)->increment('stock', $item->qty);
            }
            $order->update(['status' => $status]);
        });
    }
}