<?php
use App\Http\Controllers\Api\{AdminController, AuthController, CategoryController, ProfileController, ShopController};
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

Route::get('products', [ShopController::class, 'products']);
Route::get('products/{id}', [ShopController::class, 'show']);
Route::get('categories', [CategoryController::class, 'index']);
Route::post('checkout', [ShopController::class, 'checkout'])->middleware('throttle:10,1');
Route::post('midtrans/notification', [ShopController::class, 'notification']);

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('google', [AuthController::class, 'googleRedirect']);
    Route::get('google/callback', [AuthController::class, 'googleCallback']);
    Route::post('exchange', [AuthController::class, 'exchange'])->middleware('throttle:20,1');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
});
Route::middleware('auth:sanctum')->prefix('me')->group(function () {
    Route::get('/', [AuthController::class, 'me']);
    Route::get('orders', [AuthController::class, 'orders']);
    Route::get('profile', [ProfileController::class, 'show']);
    Route::post('onboarding', [ProfileController::class, 'onboard']);
});

Route::post('admin/login', [AdminController::class, 'login'])->middleware('throttle:5,1');
Route::middleware(['auth:sanctum', EnsureAdmin::class])->prefix('admin')->group(function () {
    Route::post('logout', [AdminController::class, 'logout']);
    Route::get('products', [AdminController::class, 'products']);
    Route::post('products', [AdminController::class, 'saveProduct']);
    Route::post('products/{product}', [AdminController::class, 'saveProduct']);
    Route::delete('products/{product}', [AdminController::class, 'deleteProduct']);
    Route::post('products/{product}/images', [AdminController::class, 'addImage']);
    Route::post('products/{product}/images/order', [AdminController::class, 'orderImages']);
    Route::delete('images/{image}', [AdminController::class, 'deleteImage']);
    Route::get('categories', [CategoryController::class, 'index']);
    Route::post('categories/{slug}', [CategoryController::class, 'save']);
    Route::delete('categories/{slug}', [CategoryController::class, 'destroy']);
    Route::get('orders', [AdminController::class, 'orders']);
    Route::post('orders/{order}/shipping', [AdminController::class, 'ship']);
    Route::get('customers', [AdminController::class, 'customers']);
});