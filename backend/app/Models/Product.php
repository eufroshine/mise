<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{
    protected $guarded = [];
    protected $hidden = ['image'];
    protected $appends = ['image_url'];

    // sizes: ["S","M","L"] | colors: [{"name":"Hitam","hex":"#20232c"}]
    protected function casts(): array
    {
        return ['sizes' => 'array', 'colors' => 'array'];
    }

    protected static function booted(): void
    {
        // Hapus file di Supabase saat produk dihapus
        static::deleting(function (Product $product) {
            if ($product->image) {
                Storage::disk('s3')->delete($product->image);
            }
        });

        // Hapus file lama di Supabase saat gambar produk diganti
        static::updating(function (Product $product) {
            if ($product->isDirty('image') && $product->getOriginal('image')) {
                Storage::disk('s3')->delete($product->getOriginal('image'));
            }
        });
    }

    // URL publik dibentuk dari AWS_URL (bucket Supabase yang public)
    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => $this->image ? Storage::disk('s3')->url($this->image) : null);
    }
}