<p>Halo {{ $order->name }}, pembayaran untuk {{ $order->code }} sudah kami terima.</p>
<p>Total: Rp{{ number_format($order->total, 0, ',', '.') }}</p>
