<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ProductImage extends Model
{
    protected $guarded = [];
    protected $hidden = ['path', 'product_id', 'created_at', 'updated_at'];
    protected $appends = ['url'];

    protected function casts(): array
    {
        return ['is_main' => 'boolean'];
    }

    protected static function booted(): void
    {
        // file di Supabase ikut terhapus bersama barisnya
        static::deleting(fn (self $i) => Storage::disk('s3')->delete($i->path));
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    protected function url(): Attribute
    {
        return Attribute::get(fn () => Storage::disk('s3')->url($this->path));
    }
}