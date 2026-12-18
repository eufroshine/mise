<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    const BEST_SELLER_MIN = 10; // jumlah terjual (order paid) untuk badge Best Seller

    protected $guarded = [];
    protected $with = ['variants', 'images'];
    protected $hidden = ['created_at', 'updated_at', 'sold'];
    protected $appends = ['stock', 'sizes', 'colors', 'image_url', 'badges'];

    protected function casts(): array
    {
        return ['size_chart' => 'array', 'published_at' => 'datetime'];
    }

    public function variants(): HasMany { return $this->hasMany(ProductVariant::class)->orderBy('id'); }
    public function images(): HasMany { return $this->hasMany(ProductImage::class)->orderBy('position'); }
    public function orderItems(): HasMany { return $this->hasMany(OrderItem::class); }

    public function scopeWithSold($q)
    {
        return $q->withSum(['orderItems as sold' => fn ($i) => $i->whereHas('order', fn ($o) => $o->where('status', 'paid'))], 'qty');
    }

    // kompatibel dengan frontend lama: total stok, daftar ukuran, daftar warna
    protected function stock(): Attribute
    {
        return Attribute::get(fn () => (int) $this->variants->sum('stock'));
    }

    protected function sizes(): Attribute
    {
        return Attribute::get(fn () => $this->variants->pluck('size')->filter()->unique()->values()->all());
    }

    protected function colors(): Attribute
    {
        return Attribute::get(fn () => $this->variants->filter(fn ($v) => $v->color_name)->unique('color_name')
            ->map(fn ($v) => ['name' => $v->color_name, 'hex' => $v->color_hex])->values()->all());
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => ($this->images->firstWhere('is_main', true) ?? $this->images->first())?->url);
    }

    protected function badges(): Attribute
    {
        return Attribute::get(function () {
            $b = [];
            if ($this->compare_at_price && $this->compare_at_price > $this->price) $b[] = 'Sale';
            if ($this->published_at && $this->published_at->gt(now()->subDays(30))) $b[] = 'New';
            if (($this->attributes['sold'] ?? 0) >= self::BEST_SELLER_MIN) $b[] = 'Best Seller';
            return $b;
        });
    }
}