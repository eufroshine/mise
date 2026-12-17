<?php
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Support\Facades\Schedule;

// cadangan jika webhook expire tidak datang
Schedule::call(function () {
    Order::where('status', 'pending')->where('created_at', '<', now()->subHours(2))
        ->each(fn ($o) => app(OrderService::class)->release($o, 'expired'));
})->everyTenMinutes();
