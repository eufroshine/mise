<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('category_images', function (Blueprint $t) {
            $t->string('slug', 30)->primary();   // tshirt | hoodie | jacket | pants | accessories
            $t->string('image');                 // path di bucket Supabase
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_images');
    }
};
