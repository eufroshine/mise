<?php
namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['Kaos Polos', 'tshirt', 75000, 20], ['Essential Tee', 'tshirt', 199000, 30],
            ['Core Hoodie', 'hoodie', 349000, 15], ['Zip Hoodie', 'hoodie', 369000, 10],
            ['Coach Jacket', 'jacket', 459000, 8],
            ['Cargo Pants', 'pants', 299000, 12], ['Chino Pants', 'pants', 279000, 14],
            ['Totebag Kanvas', 'accessories', 50000, 15], ['Baseball Cap', 'accessories', 129000, 25],
        ];
        // aman dijalankan ulang: stok produk lama tidak di-reset
        foreach ($items as [$name, $cat, $price, $stock]) {
            $p = Product::firstOrNew(['name' => $name]);
            $p->fill(['category' => $cat, 'price' => $price]);
            if (! $p->exists) {
                $p->stock = $stock;
            }
            $p->save();
        }
    }
}