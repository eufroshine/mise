<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('products', function (Blueprint $t) {
            $t->json('sizes')->nullable();  // ["S","M","L"]
            $t->json('colors')->nullable(); // [{"name":"Hitam","hex":"#20232c"}]
        });
        Schema::table('order_items', function (Blueprint $t) {
            $t->string('size')->nullable();
            $t->string('color')->nullable();
            $t->string('color_hex')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('order_items', fn (Blueprint $t) => $t->dropColumn(['size', 'color', 'color_hex']));
        Schema::table('products', fn (Blueprint $t) => $t->dropColumn(['sizes', 'colors']));
    }
};
