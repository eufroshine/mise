<?php
namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class MakeAdmin extends Command
{
    protected $signature = 'mise:admin {email}';
    protected $description = 'Buat akun admin baru, atau jadikan akun yang ada sebagai admin';

    public function handle(): int
    {
        $user = User::firstOrNew(['email' => $this->argument('email')]);
        if (! $user->exists) {
            $user->name = $this->ask('Nama');
            $user->password = Hash::make($this->secret('Password (min. 8 karakter)'));
        }
        $user->is_admin = true;
        $user->save();
        $this->info($user->email.' sekarang admin.');
        return self::SUCCESS;
    }
}