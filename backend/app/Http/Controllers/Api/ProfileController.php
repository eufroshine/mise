<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $r)
    {
        $u = $r->user();
        return [
            'name' => $u->name,
            'email' => $u->email,
            'onboarded' => $u->onboarded_at !== null,
            'member_id' => 'MSE-'.str_pad((string) $u->id, 6, '0', STR_PAD_LEFT),
            'phone' => $u->phone,
            'nickname' => $u->nickname,
            'birthdate' => $u->birthdate,
            'gender' => $u->gender,
            'fit' => $u->fit_profile ? json_decode($u->fit_profile, true) : null,
            'address' => Address::where('user_id', $u->id)->where('is_primary', true)->first(),
        ];
    }

    // dikirim sekali di langkah terakhir; draf selama pengisian hanya disimpan di browser
    public function onboard(Request $r)
    {
        $phone = ['regex:/^[0-9]{9,13}$/'];
        $d = $r->validate([
            'name' => 'required|string|min:2|max:100',
            'nickname' => 'nullable|string|max:40',
            'phone' => ['required', ...$phone],
            'birthdate' => 'nullable|date|before:today',
            'gender' => ['nullable', Rule::in(['Pria', 'Wanita', 'Lainnya'])],
            'address.label' => ['required', Rule::in(['Rumah', 'Kantor', 'Kost', 'Lainnya'])],
            'address.recipient_name' => 'required|string|min:2|max:100',
            'address.recipient_phone' => ['required', ...$phone],
            'address.province' => 'required|string|max:60',
            'address.city' => 'required|string|max:80',
            'address.district' => 'required|string|max:80',
            'address.village' => 'nullable|string|max:80',
            'address.postal_code' => ['required', 'regex:/^[0-9]{5}$/'],
            'address.full_address' => 'required|string|min:10|max:300',
            'address.courier_note' => 'nullable|string|max:150',
            'fit' => 'nullable|array',
            'fit.height' => 'nullable|integer|between:120,220',
            'fit.weight' => 'nullable|integer|between:30,160',
            'fit.preferred' => ['nullable', Rule::in(['Slim', 'Regular', 'Oversized'])],
            'fit.categories' => 'nullable|array|max:5',
            'fit.categories.*' => 'string|max:20',
            'marketing_opt_in' => 'nullable|boolean',
            'terms' => 'accepted',
        ]);

        $u = $r->user();
        DB::transaction(function () use ($d, $u) {
            $u->forceFill([
                'name' => $d['name'],
                'nickname' => $d['nickname'] ?? null,
                'phone' => $d['phone'],
                'birthdate' => $d['birthdate'] ?? null,
                'gender' => $d['gender'] ?? null,
                'fit_profile' => json_encode($d['fit'] ?? null),
                'marketing_opt_in' => $d['marketing_opt_in'] ?? false,
                'onboarded_at' => $u->onboarded_at ?? now(),
            ])->save();
            Address::updateOrCreate(['user_id' => $u->id, 'is_primary' => true], $d['address']);
        });

        return $this->show($r);
    }
}