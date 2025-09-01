<?php

namespace App\Models;

use Illuminate\Support\Facades\File;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $appends = ['image_url'];

    public function getImageUrlAttribute()
    {
        if ($this->image == "") {
            return ""; // Return empty string if no image is set
        }
        return asset('uploads/products/small/' . $this->image);
    }

    public function product_images()
    {
        return $this->hasMany(ProductImage::class);
    }
    public function product_sizes()
    {
        return $this->hasMany(ProductSize::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($product) {
            if ($product->product_images) {
                foreach ($product->product_images as $productImage) {
                    File::delete(public_path('uploads/products/large/' . $productImage->image));
                    File::delete(public_path('uploads/products/small/' . $productImage->image));
                }
            }
        });
    }


}
