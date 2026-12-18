<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('phone', 20)->nullable();      // nomor lokal tanpa 0 / +62, mis. 81288409012
            $t->string('nickname', 40)->nullable();
            $t->date('birthdate')->nullable();
            $t->string('gender', 20)->nullable();
            $t->json('fit_profile')->nullable();      // {height, weight, preferred, categories}
            $t->boolean('marketing_opt_in')->default(false);
            $t->timestamp('onboarded_at')->nullable();
        });
        Schema::create('addresses', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('label', 20)->default('Rumah');
            $t->string('recipient_name');
            $t->string('recipient_phone', 20);
            $t->string('province');
            $t->string('city');
            $t->string('district');
            $t->string('village')->nullable();
            $t->string('postal_code', 5);
            $t->text('full_address');
            $t->string('courier_note')->nullable();
            $t->boolean('is_primary')->default(true);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('addresses');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['phone', 'nickname', 'birthdate', 'gender', 'fit_profile', 'marketing_opt_in', 'onboarded_at']));
    }
};
