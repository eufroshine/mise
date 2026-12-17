<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\{Order, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Cache, Hash};
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\GoogleProvider;

class AuthController extends Controller
{
    public function register(Request $r)
    {
        $d = $r->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:255|unique:users',
            'password' => 'required|string|min:8|max:100',
        ]);
        return $this->issue(User::create($d));
    }

    public function login(Request $r)
    {
        $d = $r->validate(['email' => 'required|email', 'password' => 'required']);
        $user = User::where('email', $d['email'])->first();
        if (! $user || ! Hash::check($d['password'], (string) $user->password)) {
            throw ValidationException::withMessages(['email' => 'Email atau password salah.']);
        }
        return $this->issue($user);
    }

    public function me(Request $r)
    {
        return $r->user()->only('id', 'name', 'email');
    }

    public function orders(Request $r)
    {
        return Order::where('user_id', $r->user()->id)->with('items')->latest()->get();
    }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()->delete();
        return response()->noContent();
    }

    private function issue(User $user): array
    {
        return ['token' => $user->createToken('customer')->plainTextToken, 'name' => $user->name];
    }

    // ---- Google ----
    private function google(): GoogleProvider
    {
        return Socialite::buildProvider(GoogleProvider::class, config('google'));
    }

    public function googleRedirect()
    {
        $state = Str::random(40); // pengaman CSRF, karena mode stateless tidak memakai session
        Cache::put("google-state:$state", true, 600);
        return $this->google()->stateless()->with(['state' => $state])->redirect();
    }

    public function googleCallback(Request $r)
    {
        $front = config('google.frontend');
        $fail = fn (string $why) => redirect("$front/login?error=$why");

        if (! $r->query('code') || ! Cache::pull('google-state:'.$r->query('state'))) {
            return $fail('google');
        }
        try {
            $g = $this->google()->stateless()->user();
        } catch (\Throwable) {
            return $fail('google');
        }
        if (! $g->getEmail() || ! ($g->user['email_verified'] ?? false)) {
            return $fail('google');
        }

        $user = User::where('google_id', $g->getId())->orWhere('email', $g->getEmail())->first();
        if ($user?->is_admin) {
            return $fail('admin'); // admin hanya lewat halaman admin
        }
        $user ??= new User(['name' => $g->getName() ?: $g->getEmail(), 'email' => $g->getEmail()]);
        $user->google_id = $g->getId();
        $user->email_verified_at ??= now();
        $user->save();

        // token tidak lewat URL: hanya kode sekali pakai yang berlaku 60 detik
        $code = Str::random(40);
        Cache::put("google-code:$code", $user->createToken('customer')->plainTextToken, 60);
        return redirect("$front/auth/google?code=$code");
    }

    public function exchange(Request $r)
    {
        $token = Cache::pull('google-code:'.(string) $r->input('code'));
        abort_unless($token, 422);
        return ['token' => $token];
    }
}