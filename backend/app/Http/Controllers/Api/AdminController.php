<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\{Order, OrderItem, Product, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Hash, Storage};
use Illuminate\Validation\{Rule, ValidationException};

class AdminController extends Controller
{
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
        return Product::latest('id')->get();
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

    public function saveProduct(Request $r, ?Product $product = null)
    {
        $d = $r->validate([
            'name' => 'required|string|max:255',
            'category' => ['required', Rule::in(['tshirt', 'hoodie', 'jacket', 'pants', 'accessories'])],
            'price' => 'required|integer|min:0',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string|max:300',
            'image' => 'nullable|image|max:2048',
        ]);
        unset($d['image']);
        // sizes/colors hanya diubah jika dikirim (tombol +/- stok tidak mengirimnya)
        if ($r->has('sizes')) {
            $sizes = json_decode((string) $r->input('sizes'), true);
            validator(['s' => $sizes], ['s' => 'array|max:15', 's.*' => 'string|max:12'])->validate();
            $d['sizes'] = array_values(array_unique(array_map('trim', $sizes)));
        }
        if ($r->has('colors')) {
            $colors = json_decode((string) $r->input('colors'), true);
            validator(['c' => $colors], [
                'c' => 'array|max:20',
                'c.*.name' => 'required|string|max:30',
                'c.*.hex' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            ])->validate();
            $d['colors'] = array_map(fn ($c) => ['name' => trim($c['name']), 'hex' => strtolower($c['hex'])], $colors);
        }
        if ($r->hasFile('image')) {
            if ($product?->image) {
                Storage::disk('s3')->delete($product->image);
            }
            $d['image'] = Storage::disk('s3')->putFile('products', $r->file('image'));
        }
        $product = $product ? tap($product)->update($d) : Product::create($d);
        return $product->fresh();
    }

    public function deleteProduct(Product $product)
    {
        if (OrderItem::where('product_id', $product->id)->exists()) {
            throw ValidationException::withMessages(['product' => 'Produk ini sudah pernah dipesan. Set stoknya ke 0 saja.']);
        }
        $image = $product->image;
        $product->delete();
        if ($image) {
            Storage::disk('s3')->delete($image);
        }
        return response()->noContent();
    }
}