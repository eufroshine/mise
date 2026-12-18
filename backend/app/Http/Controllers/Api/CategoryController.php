<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CategoryImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CategoryController extends Controller
{
    // urutan dan slug harus sama dengan CATEGORIES di frontend (lib/shop.ts)
    private const SLUGS = ['tshirt', 'hoodie', 'jacket', 'pants', 'accessories'];

    // publik dan juga dipakai admin: selalu mengembalikan kelima kategori
    public function index()
    {
        $paths = CategoryImage::pluck('image', 'slug');
        return collect(self::SLUGS)->map(fn ($s) => [
            'slug' => $s,
            'image_url' => isset($paths[$s]) ? Storage::disk('s3')->url($paths[$s]) : null,
        ])->values();
    }

    public function save(Request $r, string $slug)
    {
        abort_unless(in_array($slug, self::SLUGS, true), 404);
        $r->validate(['image' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048']);

        $row = CategoryImage::firstOrNew(['slug' => $slug]);
        $path = $r->file('image')->store('categories', 's3');
        if ($row->image) Storage::disk('s3')->delete($row->image);
        $row->image = $path;
        $row->save();

        return $this->index();
    }

    public function destroy(string $slug)
    {
        abort_unless(in_array($slug, self::SLUGS, true), 404);
        if ($row = CategoryImage::find($slug)) {
            Storage::disk('s3')->delete($row->image);
            $row->delete();
        }
        return $this->index();
    }
}