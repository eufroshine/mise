<?php

namespace App\Filament\Resources\Products\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->label('Nama')->required()->maxLength(255),
            Select::make('category')->label('Kategori')->required()->options([
                'tshirt' => 'T-Shirt',
                'hoodie' => 'Hoodie',
                'jacket' => 'Jacket',
                'pants' => 'Pants',
                'accessories' => 'Accessories',
            ]),
            TextInput::make('price')->label('Harga')->prefix('Rp')->required()->numeric()->minValue(0),
            TextInput::make('stock')->label('Stok')->required()->numeric()->minValue(0)->default(0),
            FileUpload::make('image')
                ->label('Foto produk (rasio 4:5)')
                ->image()
                ->maxSize(2048)
                ->disk('s3')
                ->visibility('public'),
        ]);
    }
}