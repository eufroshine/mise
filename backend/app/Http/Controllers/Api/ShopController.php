<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\OrderPaid;
use App\Models\{Order, Product};
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB, Mail};

class ShopController extends Controller
{
    // hanya produk berstatus aktif yang tampil di toko
    public function products(Request $request)
    {
        return Product::withSold()->where('status', 'active')
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->orderBy('name')->get();
    }

    public function show(int $id)
    {
        return Product::withSold()->where('status', 'active')->findOrFail($id);
    }

    public function checkout(Request $request, OrderService $orders)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email',
            'address' => 'required|string|max:500',
            'items' => 'required|array|min:1|max:20',
            'items.*.id' => 'required|integer|exists:products,id',
            'items.*.size' => 'nullable|string|max:12',
            'items.*.color' => 'nullable|string|max:30',
            'items.*.qty' => 'required|integer|min:1|max:99',
        ]);
        $data['user_id'] = $request->user('sanctum')?->id; // null untuk tamu
        return ['redirect_url' => $orders->checkout($data)];
    }

    // status bayar hanya diubah di sini (webhook Midtrans yang terverifikasi)
    public function notification(Request $r, OrderService $orders)
    {
        $signature = hash('sha512', $r->input('order_id').$r->input('status_code').$r->input('gross_amount').config('midtrans.server_key'));
        abort_unless(hash_equals($signature, (string) $r->input('signature_key')), 403);

        $order = Order::where('code', $r->input('order_id'))->firstOrFail();
        abort_unless((int) $r->input('gross_amount') === (int) $order->total, 422);

        $status = $r->input('transaction_status');
        $paid = $status === 'settlement' || ($status === 'capture' && $r->input('fraud_status') === 'accept');

        if ($paid) {
            DB::transaction(function () use ($order) {
                $o = Order::lockForUpdate()->find($order->id);
                if ($o->status === 'pending') {
                    $o->update(['status' => 'paid']);
                    DB::afterCommit(fn () => Mail::to($o->email)->queue(new OrderPaid($o)));
                } elseif (in_array($o->status, ['expired', 'failed'])) {
                    $o->update(['status' => 'review']);
                }
            });
        } elseif (in_array($status, ['expire', 'cancel', 'deny'])) {
            // deny bisa dicoba ulang di Snap, jadi stok dilepas hanya saat expire/cancel
            if ($status !== 'deny') {
                $orders->release($order, 'expired');
            }
        }
        return response()->noContent();
    }
}