<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\{DB, Schema};

return new class extends Migration {
    public function up(): void
    {
        Schema::table('products', function (Blueprint $t) {
            $t->unsignedBigInteger('compare_at_price')->nullable();
            $t->string('material')->nullable();
            $t->unsignedSmallInteger('gsm')->nullable();
            $t->string('fit')->nullable();
            $t->text('care')->nullable();
            $t->string('status')->default('active')->index(); // produk lama tetap tampil
            $t->json('size_chart')->nullable();
            $t->unsignedInteger('weight_grams')->nullable();
            $t->timestamp('published_at')->nullable();
        });
        Schema::create('product_variants', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained()->cascadeOnDelete();
            $t->string('size')->nullable();
            $t->string('color_name')->nullable();
            $t->string('color_hex', 7)->nullable();
            $t->string('sku')->nullable()->unique();
            $t->unsignedInteger('stock')->default(0);
            $t->timestamps();
        });
        Schema::create('product_images', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained()->cascadeOnDelete();
            $t->string('color_name')->nullable(); // null = foto umum
            $t->string('path');
            $t->unsignedSmallInteger('position')->default(0);
            $t->boolean('is_main')->default(false);
            $t->timestamps();
        });
        Schema::table('order_items', fn (Blueprint $t) => $t->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete());
        Schema::table('orders', fn (Blueprint $t) => $t->string('shipping_status')->default('processing'));

        // pindahkan stok, ukuran, warna, dan foto lama ke tabel baru
        foreach (DB::table('products')->get() as $p) {
            $sizes = json_decode($p->sizes ?? 'null', true) ?: [null];
            $colors = json_decode($p->colors ?? 'null', true) ?: [null];
            $n = count($sizes) * count($colors);
            $i = 0;
            foreach ($sizes as $s) {
                foreach ($colors as $c) {
                    DB::table('product_variants')->insert([
                        'product_id' => $p->id, 'size' => $s, 'color_name' => $c['name'] ?? null, 'color_hex' => $c['hex'] ?? null,
                        'stock' => intdiv($p->stock, $n) + ($i++ === 0 ? $p->stock % $n : 0),
                        'created_at' => now(), 'updated_at' => now(),
                    ]);
                }
            }
            if ($p->image) {
                DB::table('product_images')->insert(['product_id' => $p->id, 'path' => $p->image, 'is_main' => true, 'created_at' => now(), 'updated_at' => now()]);
            }
            DB::table('products')->where('id', $p->id)->update(['published_at' => $p->created_at]);
        }
        Schema::table('products', fn (Blueprint $t) => $t->dropColumn(['stock', 'sizes', 'colors', 'image']));
    }

    public function down(): void
    {
        // tidak bisa dikembalikan otomatis: data lama sudah dipindah ke varian
    }
};
